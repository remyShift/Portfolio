# Avatar

The skin of the avatar of the fitting room (ADR 0019): his head, his arms and his hands. The clothes hide the rest.

![The head without a face and the two arms, palms to the front](preview.jpg)

- `shapes.py` holds the rough shapes of each part, in the axes and the sizes of the scene. `clay.py` melts them into one another and finds the surface around them. `build.py` runs both in Blender, cuts each part down to about 7,000 faces and writes `public/models/avatar.glb`. There is no `.blend` to edit: change the scripts, run them, and commit the `.glb` with them.
- `preview.jpg` was drawn by Blender from the exported file.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/avatar/build.py
```

The `.glb` weighs 341 KB, 238 KB gzipped, and the tattoos 55 KB. Its numbers are on fewer bits through `models/lighter.py`, which three.js reads without a decoder. The whole avatar has to stay under 1 MB.

## What the scene relies on

- **Three parts**, `Head`, `LeftArm` and `RightArm`. The left is that of the avatar, which faces the visitor.
- **They stand as the skeleton does before any pose**, the hips at the origin and the arms along the body: `scene/skin.ts` finds which joints hold a point from its height. Move a joint in `scene/skeleton.ts`, and the shapes have to follow.
- **The palms are to the front, and the thumbs away from the body.** So a raised hand waves with its palm to the visitor, its thumb towards the head.
- **The tattoos are a picture of their own**, `public/models/tattoos.webp`: the left arm, then the right one, both unrolled as seen from outside, from the shoulder at the top to a little under the wrist. The cut is along the body. It is white where the skin is bare, and the scene multiplies the colour of the skin by it. They were traced from the tattoos of Rémy: only the ink is there, nothing of the photos.
- **The head has no face.** A scan of Rémy takes its place later. His photos and his scan never enter this repository, which is public.
