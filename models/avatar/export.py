"""Exports the open file to public/models, under its own name, with the settings the site needs.

/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/outfits/fleece.blend -P models/avatar/export.py
"""

import sys
from pathlib import Path

import bpy

sys.path.append(str(Path(__file__).resolve().parents[1]))
from lighter import make_lighter  # noqa: E402  Why here: Blender runs the script, the folder is not on its path.

HERE = Path(__file__).resolve().parent
PUBLIC_MODELS = HERE.parents[1] / "public" / "models"
OUTPUT = PUBLIC_MODELS / Path(bpy.data.filepath).resolve().relative_to(HERE).with_suffix(".glb")

bpy.ops.export_scene.gltf(
    filepath=str(OUTPUT),
    export_yup=True,
    export_image_format="WEBP",
    export_image_quality=76,
    export_animations=False,
    export_skins=True,
)
make_lighter(OUTPUT)
print(f"{OUTPUT.name}: {OUTPUT.stat().st_size / 1000:.0f} KB")
