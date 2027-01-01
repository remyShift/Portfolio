"""Makes the giant: drops his clothes on him, paints their fabrics, and writes him in `public/models/`, in three
files: what the collar shows and who flies around him, for them to come early, then all the rest.

`--drapes FOLDER` keeps what the simulation gives there, and takes it back the next time: it is the longest part.
"""

import argparse
import pickle
import re
import sys
from pathlib import Path
from zlib import crc32

import bpy
import bmesh  # It only exists once bpy is there.
import numpy as np

HERE = Path(__file__).parent
sys.path += [str(HERE), str(HERE.parent)]

import city  # noqa: E402
import denim  # noqa: E402
import flowers  # noqa: E402
import helicopter  # noqa: E402
import hoodie  # noqa: E402
import jacket  # noqa: E402
import prints  # noqa: E402
import shoes  # noqa: E402
from jeans import jeans  # noqa: E402
from lighter import compress, make_lighter  # noqa: E402
from volvic import volvic  # noqa: E402

MODELS = HERE.parents[1] / "public/models"
SEEN_AT_THE_COLLAR = re.compile(r"(Left|Right)(Side|Sleeve|Hand|Pocket|Welt|Tape|Teeth)|Hood|HoodLining|Neck|Signs|Hips")
# Who flies around him, in a file of their own: they come in right after him, before what the page goes down to.
VISITORS = re.compile(r"Volvic|Helicopter|Rotor|Beacons")
# Of their triangles.
KEPT_OF_A_VISITOR = {
    "Volvic": 0.45, "VolvicEyes": 0.3, "VolvicHarness": 0.5, "VolvicCords": 0.5,
    "Helicopter": 0.6, "HelicopterGlass": 0.4, "HelicopterFittings": 0.45,
}
# A phone shows him down to there before he moves, in units of the scene.
BOTTOM_OF_THE_COLLAR = -3.4
FONTS = Path(bpy.utils.system_resource("DATAFILES")) / "fonts"
# In units of the scene.
REACH_OF_THE_SHADE = 0.9
BEFORE_THEIR_PLACE = {"Hill": 20, "Tower": 40, "Name": 60, "Volvic": 80, "Helicopter": 100}


def fabrics():
    """How each fabric is painted, how it shines, and the fine relief that repeats on it."""
    grain, knit, twill, weave = prints.grain(), prints.knit(), prints.twill(), prints.weave()
    embroidery, threads_of_silk = flowers.embroidery()
    seam, relief_of_seam = denim.seam()
    worn_leather = {"Roughness": 0.5, "Coat Weight": 0.18, "Coat Roughness": 0.4}
    metal = {"Metallic": 0.85, "Roughness": 0.32}
    return {
        "leather": {"image": prints.leather(), "relief": (grain, (7, 10.5)), **worn_leather},
        "sleeve": {"image": prints.sleeve(), "relief": (grain, (6.5, 9.5)), **worn_leather},
        "hood": {"image": prints.hood(), "relief": (grain, (10, 5)), **worn_leather},
        "lining": {"image": prints.lining(), "relief": (weave, (16, 16)), "Roughness": 0.94},
        "facing": {"image": prints.facing(), "relief": (grain, (0.7, 10.5)), **worn_leather},
        "welt": {"colour": "#1b1b1d", "relief": (grain, (1, 4)), **worn_leather},
        "tape": {"colour": "#0b0b0d", "Roughness": 0.9},
        "metal": {"colour": "#e4e8ee", **metal},
        "signs": {"image": prints.signs(), "cut": True, "Roughness": 0.36, "Metallic": 0.4},
        "jersey": {"image": prints.jersey(), "relief": (knit, (46, 28)), "Roughness": 0.95},
        "badge": {"image": prints.badge(FONTS), "cut": True, "relief": (twill, (9, 9)), "Roughness": 0.9},
        "plaid": {"image": prints.plaid(), "relief": (twill, (28, 10)), "Roughness": 0.92},
        "skin": {"colour": "#e0a88c", "Roughness": 0.6},
        "denim": {"image": denim.threads(), "repeats": denim.REPEATS, "relief": (denim.weave(), (20, 12)), "Roughness": 0.94},
        "seam": {"image": seam, "relief": (relief_of_seam, (1, 1)), "Roughness": 0.9},
        "embroidery": {"image": embroidery, "cut": True, "relief": (threads_of_silk, (1, 1)), "Roughness": 0.55},
        "upper": {"image": prints.upper(), "relief": (knit, (18, 18)), "Roughness": 0.88},
        "sole": {"image": prints.sole(), "Roughness": 0.55},
        "laces": {"colour": "#1d1e24", "relief": (knit, (4, 12)), "Roughness": 0.95},
        "ground": {"image": city.streets(), "faded": True, "Roughness": 0.88},
        "water": {"colour": "#6d9fb0", "Roughness": 0.14, "Metallic": 0.2},
        "windows": {"image": city.windows(), "Roughness": 0.7},
        "fur": {"colour": "#ffffff", "Roughness": 0.9},
        "shiny": {"colour": "#ffffff", "Roughness": 0.08},
        "police": {"image": helicopter.paint_of_the_police(FONTS), "Roughness": 0.32, "Coat Weight": 0.5, "Coat Roughness": 0.1},
        "glass": {"colour": "#141c28", "Roughness": 0.06, "Metallic": 0.5},
        "plain": {"colour": "#ffffff", "Roughness": 0.75},
    }


def clothes(drapes):
    """Every piece, the falls of the fabrics from the folder when they are there."""

    def once(name, make):
        file = drapes and drapes / f"{name}.pickle"
        if file and file.exists():
            return pickle.loads(file.read_bytes())
        made = make()
        if file:
            file.write_bytes(pickle.dumps(made))
        return made

    sides = once("jacket", jacket.jacket_sides)
    pieces = [piece for side, (grid, places) in sides.items() for piece in jacket.side_pieces(side, grid, places)]
    pieces.append(jacket.signs(*sides[-1]))
    pieces += [once(f"sleeve{side}", lambda side=side: jacket.sleeve(side)) for side in (-1, 1)]
    pieces += [jacket.hand(side) for side in (-1, 1)]
    pieces += [*once("hood", jacket.hood), *once("hoodie", hoodie.hoodie), hoodie.plaid_hood(), hoodie.neck()]
    worn, legs = once("jeans", jeans)
    pieces += [worn, denim.seams(legs), flowers.flowers(legs)]
    return [*pieces, *shoes.shoes(), *city.city(), *volvic(), *helicopter.helicopter()]


def add_piece(piece):
    mesh = bpy.data.meshes.new(piece.name)
    mesh.from_pydata(piece.points.tolist(), [], piece.faces)
    fabric_places = mesh.uv_layers.new(name="fabric").data
    corners = np.concatenate([np.asarray(face) for face in piece.faces])
    # A piece gives the place of each of its points, or of each corner of its faces.
    places = piece.places[corners] if len(piece.places) == len(piece.points) else piece.places
    fabric_places.foreach_set("uv", places.ravel())
    if piece.colours is not None:
        colours = mesh.color_attributes.new("shade", "FLOAT_COLOR", "POINT")
        colours.data.foreach_set("color", np.column_stack([piece.colours, np.ones(len(piece.points))]).ravel())
    mesh.shade_smooth() if piece.smooth else mesh.shade_flat()
    made = bpy.data.objects.new(piece.name, mesh)
    bpy.context.scene.collection.objects.link(made)
    bpy.context.view_layer.objects.active = made
    if piece.rounded:
        made.modifiers.new("rounded", "SUBSURF").levels = piece.rounded
        bpy.ops.object.modifier_apply(modifier="rounded")
    if piece.kept < 1:
        keep = made.modifiers.new("kept", "DECIMATE")
        keep.ratio, keep.vertex_group = piece.kept, _inside(made).name
        bpy.ops.object.modifier_apply(modifier="kept")
    made.data.validate()
    return made


def _inside(made):
    """The points that are not on an edge of the fabric: a hem that loses some of its points is not straight any more."""
    mesh = made.data
    edges, uses = np.unique([edge for face in mesh.polygons for edge in face.edge_keys], axis=0, return_counts=True)
    inside = np.setdiff1d(np.arange(len(mesh.vertices)), edges[uses == 1])
    group = made.vertex_groups.new(name="inside")
    group.add(inside.tolist(), 1, "REPLACE")
    return group


def add_shade(made, piece):
    """How much light reaches each point, darker in the folds, kept in its colour."""
    painted = None
    if piece.colours is not None:
        painted = np.empty(len(made.data.vertices) * 4)
        made.data.color_attributes["shade"].data.foreach_get("color", painted)
    else:
        made.data.color_attributes.new("shade", "FLOAT_COLOR", "POINT")
    made.data.color_attributes.active_color = made.data.color_attributes["shade"]
    bpy.ops.object.select_all(action="DESELECT")
    made.select_set(True)
    bpy.context.view_layer.objects.active = made
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    shade = np.empty(len(made.data.vertices) * 4)
    colours = made.data.color_attributes["shade"].data
    colours.foreach_get("color", shade)
    # Why not down to black: some light always comes back from the ground and the sky.
    shade = piece.darkest + (1 - piece.darkest) * shade
    colours.foreach_set("color", shade if painted is None else shade * painted)


def material_of(name, look):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    nodes, links = material.node_tree.nodes, material.node_tree.links
    surface = nodes["Principled BSDF"]
    for slot, value in look.items():
        if slot in surface.inputs:
            surface.inputs[slot].default_value = value
    if "colour" in look:
        surface.inputs["Base Color"].default_value = (*city._colour(look["colour"]), 1)
    if "image" in look:
        painted = _texture(nodes, f"{name}-colours", look["image"])
        if "repeats" in look:
            _repeat(nodes, links, painted, look["repeats"])
        links.new(painted.outputs["Color"], surface.inputs["Base Color"])
        if look.get("cut") or look.get("faded"):
            links.new(painted.outputs["Alpha"], surface.inputs["Alpha"])
    if "relief" in look:
        image, repeats = look["relief"]
        _add_relief(nodes, links, _texture(nodes, _name_of(image), image, "Non-Color"), repeats)
    material.use_backface_culling = name in ("leather", "lining", "facing", "signs", "jersey")
    return material


def _name_of(image):
    return f"relief-{crc32(image.tobytes()):x}"


def _add_relief(nodes, links, texture, repeats):
    _repeat(nodes, links, texture, repeats)
    relief = nodes.new("ShaderNodeNormalMap")
    links.new(texture.outputs["Color"], relief.inputs["Color"])
    links.new(relief.outputs["Normal"], nodes["Principled BSDF"].inputs["Normal"])


def _repeat(nodes, links, texture, repeats):
    mapping, places = nodes.new("ShaderNodeMapping"), nodes.new("ShaderNodeUVMap")
    mapping.inputs["Scale"].default_value = (*repeats, 1)
    links.new(places.outputs["UV"], mapping.inputs["Vector"])
    links.new(mapping.outputs["Vector"], texture.inputs["Vector"])


def _texture(nodes, name, image, space="sRGB"):
    kept = bpy.data.images.get(name)
    if not kept:
        kept = bpy.data.images.new(name, image.width, image.height, alpha=image.mode == "RGBA")
        kept.colorspace_settings.name = space
        pixels = np.asarray(image.convert("RGBA"), np.float32)[::-1] / 255
        kept.pixels.foreach_set(pixels.ravel())
        kept.pack()
    node = nodes.new("ShaderNodeTexImage")
    node.image = kept
    return node


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--drapes", type=Path)
    asked = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    if asked.drapes:
        asked.drapes.mkdir(parents=True, exist_ok=True)
    pieces = clothes(asked.drapes)

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    materials = {name: material_of(name, look) for name, look in fabrics().items()}
    made = {piece.name: add_piece(piece) for piece in pieces}
    scene.world = bpy.data.worlds.new("sky")
    scene.world.light_settings.distance = REACH_OF_THE_SHADE
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 32
    # Why not in their own fabric yet: where it is see-through, no shade is measured and it stays black.
    bare = bpy.data.materials.new("bare")
    for piece in pieces:
        made[piece.name].data.materials.append(bare)
        made[piece.name].hide_render = piece.sewn or (not piece.shaded and piece.name != "Ground")
    # Why: the site puts them in their place. Until then they stand in the middle of him, in the dark.
    for start, away in BEFORE_THEIR_PLACE.items():
        for name in made:
            if name.startswith(start):
                made[name].location.x = away
    # What is sewn on another one comes last, or it would darken what it lies on.
    for piece in sorted(pieces, key=lambda piece: piece.sewn):
        if piece.shaded:
            made[piece.name].hide_render = False
            add_shade(made[piece.name], piece)
            made[piece.name].hide_render = piece.sewn
    for piece in pieces:
        made[piece.name].location.x = 0
        made[piece.name].data.materials[0] = materials[piece.fabric]
    hips_of(made["Jeans"])
    first = [made for made in scene.objects if SEEN_AT_THE_COLLAR.fullmatch(made.name)]
    visitors = [made for made in scene.objects if VISITORS.match(made.name)]
    for visitor in visitors:
        simplify(visitor)
    write(MODELS / "giant.glb", first)
    write(MODELS / "giant-visitors.glb", visitors)
    write(MODELS / "giant-rest.glb", [made for made in scene.objects if made not in first and made not in visitors])


def simplify(visitor):
    """Fewer triangles: who flies around him is never larger than a third of the screen, and has to come early."""
    modifier = visitor.modifiers.new("fewer", "DECIMATE")
    modifier.ratio = KEPT_OF_A_VISITOR.get(visitor.name, 1)
    seen = visitor.evaluated_get(bpy.context.evaluated_depsgraph_get())
    visitor.data = bpy.data.meshes.new_from_object(seen)
    visitor.modifiers.clear()


def hips_of(jeans):
    """The top of the jeans, for the first file. They leave when the whole jeans come."""
    hips = bpy.data.objects.new("Hips", jeans.data.copy())
    bpy.context.scene.collection.objects.link(hips)
    cut = bmesh.new()
    cut.from_mesh(hips.data)
    below = [face for face in cut.faces if max(point.co.y for point in face.verts) < BOTTOM_OF_THE_COLLAR]
    bmesh.ops.delete(cut, geom=below, context="FACES")
    cut.to_mesh(hips.data)
    cut.free()


def write(path, pieces):
    bpy.ops.object.select_all(action="DESELECT")
    for made in pieces:
        made.hide_set(False)
        made.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=str(path),
        export_format="GLB",
        use_selection=True,
        # Everything here has y up already.
        export_yup=False,
        export_image_format="WEBP",
        export_image_quality=75,
        export_vertex_color="ACTIVE",
        export_all_vertex_colors=False,
        export_active_vertex_color_when_no_material=False,
        export_animations=False,
    )
    make_lighter(path, colours_on=255)
    compress(path)
    print(f"{path.name}: {path.stat().st_size / 1000:.0f} kB")


main()
