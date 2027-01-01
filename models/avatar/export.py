"""Exports avatar.blend to public/models/avatar.glb, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
"""

import sys
from pathlib import Path

import bpy

sys.path.append(str(Path(__file__).resolve().parents[1]))
from lighter import make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

OUTPUT = Path(__file__).resolve().parents[2] / "public" / "models" / "avatar.glb"

bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_yup=True,
    export_image_format="WEBP",
    export_image_quality=82,
    export_animations=False,
    export_skins=True,
)
make_lighter(OUTPUT)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size / 1000:.0f} KB")
