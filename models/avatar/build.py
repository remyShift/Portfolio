"""Builds the skin of the avatar of the fitting room, and writes public/models/avatar.glb.

/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/avatar/build.py
"""

import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.append(str(Path(__file__).resolve().parents[1]))
sys.path.append(str(Path(__file__).resolve().parent))
from clay import surface  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.
from lighter import make_lighter  # noqa: E402
from shapes import NECK, SHOULDER, head, left_arm  # noqa: E402

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "avatar.glb"
MIRROR = np.array([-1, 1, 1])


def add_part(name, corners, faces, count):
    """A part of the skin, cut down to about so many faces. Blender has z up, and its front towards -y."""
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(np.stack([corners[:, 0], -corners[:, 2], corners[:, 1]], -1).tolist(), [], faces.tolist())
    part = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(part)
    bpy.context.view_layer.objects.active = part
    smooth = part.modifiers.new("Smooth", "CORRECTIVE_SMOOTH")
    smooth.iterations, smooth.use_only_smooth = 4, True
    lighter = part.modifiers.new("Lighter", "DECIMATE")
    lighter.ratio = count / (2 * len(faces))
    for modifier in list(part.modifiers):
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    part.data.shade_smooth()


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    corners, faces = surface(left_arm(), (-0.24, -1.92, -0.24), (0.26, 0.2, 0.26), 0.006)
    add_part("LeftArm", corners + SHOULDER, faces, 6500)
    add_part("RightArm", (corners + SHOULDER) * MIRROR, faces[:, ::-1], 6500)
    corners, faces = surface(head(), (-0.5, -0.36, -0.48), (0.5, 0.86, 0.52), 0.012)
    add_part("Head", corners + (0, NECK, 0), faces, 7000)


if __name__ == "__main__":
    build()
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT), export_materials="NONE", export_yup=True)
    make_lighter(OUTPUT)
    print(f"{OUTPUT.name}: {OUTPUT.stat().st_size / 1000:.0f} KB")
