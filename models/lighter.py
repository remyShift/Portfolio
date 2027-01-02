"""Writes a model exported by Blender again, with its numbers on fewer bits (KHR_mesh_quantization).

A browser reads these numbers as they are. `compress` then divides the file by two, for a decoder that the site has
(ADR 0021).
"""

import json
import struct
import subprocess
from pathlib import Path

import numpy as np

COMPRESSOR = Path(__file__).parents[1] / "scripts/compress-model.mjs"

# Finer than this cannot be seen, and costs a third of the weight.
POSITION_STEP = 1 / 1024

FLOAT, UNSIGNED_SHORT, SHORT, UNSIGNED_BYTE, BYTE = 5126, 5123, 5122, 5121, 5120
ARRAY_BUFFER, ELEMENT_ARRAY_BUFFER = 34962, 34963
NUMPY_TYPES = {FLOAT: "<f4", UNSIGNED_SHORT: "<u2", UNSIGNED_BYTE: "u1", 5125: "<u4"}
# A fourth number that the type of the values does not count.
BYTES_BETWEEN = {"NORMAL": 4, "MOVE": 8}
WIDTHS = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def lighter(name, values, colours_on=65535):
    """The same values on fewer bits, and the type that says so. A browser reads them as they are."""
    if name == "POSITION":
        return (np.round(values / POSITION_STEP) * POSITION_STEP).astype("<f4"), {}
    # How far a shape moves each point: never as much as 1, which is a sixth of the avatar.
    if name == "MOVE":
        moved = np.round(values / POSITION_STEP) * POSITION_STEP * 32767
        return pad(np.round(moved).astype("<i2"), 0), {"componentType": SHORT, "normalized": True}
    # Each vertex has to start on a multiple of four bytes: these get a fourth number.
    # A way, and a distance under 1: what is under each point of a cloth.
    if name == "_WALL":
        return np.round(values * 32767).astype("<i2"), {"componentType": SHORT, "normalized": True}
    if name == "NORMAL":
        return pad(np.round(values * 127).astype("<i1"), 0), {"componentType": BYTE, "normalized": True}
    if name == "COLOR_0":
        number, stored = (UNSIGNED_BYTE, "<u1") if colours_on == 255 else (UNSIGNED_SHORT, "<u2")
        colours = np.round(values[:, :3].clip(0, 1) * colours_on).astype(stored)
        return pad(colours, colours_on), {"componentType": number, "normalized": True, "type": "VEC4"}
    # Why not outside of 0 to 1: a place there repeats its image, which these numbers cannot say.
    if name == "TEXCOORD_0" and values.min() >= 0 and values.max() <= 1:
        return np.round(values * 65535).astype("<u2"), {"componentType": UNSIGNED_SHORT, "normalized": True}
    if name == "WEIGHTS_0":
        return share_out(values), {"componentType": UNSIGNED_BYTE, "normalized": True}
    return values, {}


def share_out(weights):
    """Whole numbers that add up to 255 for each vertex: what the rounding loses goes to its strongest joint."""
    rounded = np.round(weights * 255).astype(int)
    strongest = rounded.argmax(1)[:, None]
    lost = 255 - rounded.sum(1, keepdims=True)
    np.put_along_axis(rounded, strongest, np.take_along_axis(rounded, strongest, 1) + lost, 1)
    return rounded.astype("u1")


def pad(values, filler):
    return np.hstack([values, np.full((len(values), 1), filler, values.dtype)])


def read_glb(path):
    content = path.read_bytes()
    header_length = struct.unpack_from("<I", content, 12)[0]
    return json.loads(content[20 : 20 + header_length]), content[28 + header_length :]


def write_glb(path, document, binary):
    header = json.dumps(document, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    length = 28 + len(header) + len(binary)
    path.write_bytes(
        struct.pack("<4sII", b"glTF", 2, length)
        + struct.pack("<I4s", len(header), b"JSON")
        + header
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )


def read_values(document, binary, accessor):
    view = document["bufferViews"][accessor["bufferView"]]
    width = WIDTHS[accessor["type"]]
    start = view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
    number = NUMPY_TYPES[accessor["componentType"]]
    values = np.frombuffer(binary, number, accessor["count"] * width, start).reshape(-1, width)
    # Blender writes some colours on whole numbers already, which stand for 0 to 1.
    return values / np.iinfo(values.dtype).max if accessor.get("normalized") else values


def make_lighter(path, colours_on=65535):
    """Writes the model again with its numbers on fewer bits, which need no decoder.

    `colours_on=255` is enough where a colour only darkens an image. Alone on a dark surface, it would show its steps.
    """
    document, binary = read_glb(path)
    lighter_binary, views = bytearray(), []
    uses = {
        index: name
        for mesh in document["meshes"]
        for primitive in mesh["primitives"]
        for name, index in (*primitive["attributes"].items(), ("indices", primitive["indices"]))
    }
    uses |= {
        target["POSITION"]: "MOVE"
        for mesh in document["meshes"]
        for primitive in mesh["primitives"]
        for target in primitive.get("targets", [])
    }
    uses |= {skin["inverseBindMatrices"]: "joints" for skin in document.get("skins", [])}
    for index, name in uses.items():
        accessor = document["accessors"][index]
        values, type_of_values = lighter(name, read_values(document, binary, accessor), colours_on)
        accessor.update(type_of_values, bufferView=len(views))
        accessor.pop("byteOffset", None)
        # Why both: the format asks for the bounds of every place, and of every move.
        if name in ("POSITION", "MOVE"):
            accessor.update(min=values[:, :3].min(0).tolist(), max=values[:, :3].max(0).tolist())
        view = {"buffer": 0, "byteOffset": len(lighter_binary), "byteLength": values.nbytes}
        # Why: the format refuses a target on what the graphics card never reads.
        if name != "joints":
            view["target"] = ELEMENT_ARRAY_BUFFER if name == "indices" else ARRAY_BUFFER
        views.append(view | ({"byteStride": BYTES_BETWEEN[name]} if name in BYTES_BETWEEN else {}))
        lighter_binary += values.tobytes() + b"\0" * (-values.nbytes % 4)

    for image in document.get("images", []):
        picture = document["bufferViews"][image["bufferView"]]
        start = picture.get("byteOffset", 0)
        image["bufferView"] = len(views)
        views.append({"buffer": 0, "byteOffset": len(lighter_binary), "byteLength": picture["byteLength"]})
        lighter_binary += binary[start : start + picture["byteLength"]] + b"\0" * (-picture["byteLength"] % 4)

    document |= {"bufferViews": views, "buffers": [{"byteLength": len(lighter_binary)}]}
    for key in ("extensionsUsed", "extensionsRequired"):
        document[key] = [*document.get(key, []), "KHR_mesh_quantization"]
    write_glb(path, document, bytes(lighter_binary))


def compress(path):
    """Compresses a model that `make_lighter` wrote. Nothing is lost: its points only change places."""
    subprocess.run(["node", COMPRESSOR, path], check=True)
