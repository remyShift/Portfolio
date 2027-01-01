# Volvic, afloat

The cat of Rémy, awake, for the fitting room (ADR 0019). He is as true to life as the avatar he floats beside: the one of the pile, in `models/volvic`, is a drawing.

![Volvic under the cap of the outfit that the avatar wears](preview.jpg)

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/avatar/volvic/build.py
```

There is no `.blend` to edit: change the scripts, run them, which takes less than a minute, and commit `public/models/volvic-afloat.glb` with them. It weighs 810 KB, about 480 KB gzipped.

- `shape.py` is his body: tubes and balls that melt into each other, and the bone that holds each.
- `coat.py` is his coat: ginger with darker stripes, white under him, and every hair drawn the way it lies.
- `build.py` makes one skin of it, paints it in one picture, adds the hairs that stand out, his whiskers and his eyes, then the bones.

## What the scene relies on

- **The bones, by their names**: `scene/volvic.ts` moves `tail1` to `tail3`, the four paws and `head`. Each has the axes of the cat.
- **`hat`**, a bone on top of his head, in the axes of his head: the caps of the outfits hang on it.
