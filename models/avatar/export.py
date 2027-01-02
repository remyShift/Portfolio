"""Exports the open file to public/models, under its own name, in the pose of the avatar and with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/outfits/shell.blend -P models/avatar/export.py
"""

import sys
from pathlib import Path

import bpy
import numpy as np

HERE = Path(__file__).resolve().parent
sys.path += [str(HERE), str(HERE.parent)]
from lighter import compress, make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.
from pose import NAMES, matrices, turns  # noqa: E402

PUBLIC_MODELS = HERE.parents[1] / "public" / "models"
OUTPUT = PUBLIC_MODELS / Path(bpy.data.filepath).resolve().relative_to(HERE).with_suffix(".glb")
# The axes of the avatar are those of the page. Those of Blender have z up, and y away from the visitor.
PULLED = ("pulled_left", "pulled_up", "pulled_front")
TO_BLENDER = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)


def held_by_joints(mesh: bpy.types.Object) -> np.ndarray:
    """How much each point follows each joint."""
    weights = np.zeros((len(mesh.data.vertices), len(NAMES)))
    joint_of_group = {group.index: NAMES.index(group.name) for group in mesh.vertex_groups}
    for point in mesh.data.vertices:
        for held in point.groups:
            weights[point.index, joint_of_group[held.group]] = held.weight
    return weights / weights.sum(1, keepdims=True)


def take_pose(mesh: bpy.types.Object, moves: np.ndarray) -> None:
    """Leaves a mesh in the pose, without joints: no limb moves in the page, so a phone has nothing to compute."""
    points = np.array([point.co for point in mesh.data.vertices])
    corners = np.array([loop.vertex_index for loop in mesh.data.loops])
    normals = np.array([corner.vector for corner in mesh.data.corner_normals])
    blended = np.einsum("pj,jkl->pkl", held_by_joints(mesh), moves)
    points = np.einsum("pkl,pl->pk", blended[:, :3], np.c_[points, np.ones(len(points))])
    normals = np.einsum("ckl,cl->ck", blended[corners][:, :3, :3], normals)
    normals /= np.linalg.norm(normals, axis=1, keepdims=True)
    mesh.data.vertices.foreach_set("co", points.astype(np.float32).ravel())
    mesh.data.update()
    mesh.data.normals_split_custom_set(normals.tolist())
    mesh.vertex_groups.clear()
    mesh.modifiers.clear()
    mesh.parent = None


def give_when_pulled(mesh: bpy.types.Object) -> None:
    """One shape for each way a garment can be pulled, which the page mixes: they are measured in the pose."""
    if PULLED[0] not in mesh.data.attributes:
        return
    points = np.array([point.co for point in mesh.data.vertices])
    mesh.shape_key_add(name="fallen")
    for name in PULLED:
        moved = np.array([each.vector for each in mesh.data.attributes[name].data])
        shape = mesh.shape_key_add(name=name)
        shape.data.foreach_set("co", (points + moved).astype(np.float32).ravel())


joints = next(each for each in bpy.data.objects if each.type == "ARMATURE")
places = {bone.name: TO_BLENDER.T @ np.array(bone.head_local) for bone in joints.data.bones}
found = matrices(places, turns(places))
axes = np.eye(4)
axes[:3, :3] = TO_BLENDER
moves = np.stack([axes @ found[name] @ axes.T for name in NAMES])
for each in [each for each in bpy.data.objects if each.type == "MESH"]:
    take_pose(each, moves)
    give_when_pulled(each)
bpy.data.objects.remove(joints)

bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_yup=True,
    export_image_format="WEBP",
    export_image_quality=76,
    export_animations=False,
    export_skins=False,
    # What is under each point of a cloth that the page moves, which starts with an underscore.
    export_attributes=True,
    export_morph_normal=False,
    export_try_sparse_sk=False,
)
make_lighter(OUTPUT)
compress(OUTPUT)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size / 1000:.0f} KB")
