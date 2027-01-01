# Avatar

Rémy and the clothes of the fitting room (ADR 0019). `avatar.blend` holds his body and his first outfit, and `outfits/` the seven others, one file each. `export.py` writes the open file to `public/models`, under the same name.

![The avatar in his black outfit, as the page shows him](preview.jpg)

![Six of the other outfits, as the page shows them](outfits/preview.jpg)

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/outfits/fleece.blend -P models/avatar/export.py
```

`avatar.glb` weighs 1.27 MB, 790 KB gzipped, and an outfit from 460 to 850 KB gzipped. Their numbers are on fewer bits through `models/lighter.py`, which three.js reads without a decoder. Each file has to stay under 1 MB gzipped.

Volvic has his own folder, `volvic/`, where a script makes him.

## Where it comes from

- **The body** is that of MakeHuman, as `ara3d-data` 1.4.0 gives it on npm, with its skin, its eyes, its brows and its hair. All of it is under CC0 1.0, free of any condition. Its sliders were set after photos of Rémy.
- **The face is close to his, no more.** A scan of his head takes its place later.
- **The clothes** were cut as patterns around that body, then left to fall on it in a cloth simulation, each in the pose of its stop. The sneakers were modelled after his own pairs, each drawn after its photos.
- **The tattoos and the prints** were traced from what Rémy wears. His photos and his scan never enter this repository, which is public.

## What the scene relies on

- **The parts, by their names**: `Skin`, `Features` (the eyes, the brows and the hair), `Top`, `Trousers`, `Cap` and `Sneakers`. `scene/skin.ts` and `scene/wardrobeOnBody.ts` ask for them. A file of `outfits/` has the last four only.
- **The joints, by their names and their places**: those of the `Joints` armature are those of `scene/skeleton.ts`, and a test holds them together. Each point says how much it follows each of them, four at most.
- **Each garment fell in the pose of its stop**, those of `scene/poses.ts`, then the pose was taken back from it: it looks odd in Blender, and right once the scene poses it. A pose that changes asks for its clothes to fall again. `poses.json` keeps the poses they fell in, and a test compares the two.
- **No skin under the clothes**: it would come through as they bend. What a garment leaves bare has to be there, so a tank top would need the shoulders back.
- **A garment has two pictures**: its colours, darker where a fold hides the light, and the way its folds and its fabric face. Nothing of it is drawn by the page.
- **The arms have their own picture**: both unrolled, the left one then the right one, with the tattoos in the colour of the skin.
