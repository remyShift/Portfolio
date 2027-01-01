# Avatar

Rémy and the clothes of the fitting room (ADR 0019), in `avatar.blend`. `export.py` writes `public/models/avatar.glb` from it.

![The avatar from the front and from the side, in his black outfit](preview.jpg)

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
```

The `.glb` weighs 1.25 MB, 760 KB gzipped. Its numbers are on fewer bits through `models/lighter.py`, which three.js reads without a decoder. The whole avatar has to stay under 1 MB gzipped.

## Where it comes from

- **The body** is that of MakeHuman, as `ara3d-data` 1.4.0 gives it on npm, with its skin, its eyes, its brows and its hair. All of it is under CC0 1.0, free of any condition. Its sliders were set after photos of Rémy.
- **The face is close to his, no more.** A scan of his head takes its place later.
- **The clothes** were cut as patterns around that body, then left to fall on it with the cloth simulation of Blender. The sneakers were modelled after his Air Max Plus.
- **The tattoos and the prints** were traced from what Rémy wears. His photos and his scan never enter this repository, which is public.

## What the scene relies on

- **The parts, by their names**: `Skin`, `Features` (the eyes, the brows and the hair), `Tee`, `Trousers`, `Cap` and `Sneakers`. `scene/skin.ts` and `scene/wardrobeOnBody.ts` ask for them. One more garment is one more object here, and one more name there.
- **The joints, by their names and their places**: those of the `Joints` armature are those of `scene/skeleton.ts`, and a test holds them together. Each point says how much it follows each of them, four at most.
- **They stand with the arms away from the body**, as the cloth fell. The scene turns them from there.
- **No skin under the clothes**: it would come through as they bend. What a garment leaves bare has to be there, so a tank top would need the shoulders back.
- **A picture is the whole colour of its garment.** An outfit that wears the same cut in a plain colour leaves it out.
- **The arms have their own picture**: both unrolled, the left one then the right one, with the tattoos in the colour of the skin.
