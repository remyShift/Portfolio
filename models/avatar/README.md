# Avatar

Rémy and the clothes of the fitting room (ADR 0019). `avatar.blend` holds his body and his first outfit, and `outfits/` the seven others, one file each. `export.py` writes the open file to `public/models`, under the same name.

![The avatar in his black outfit, as the page shows him](preview.jpg)

![Six of the other outfits, as the page shows them](outfits/preview.jpg)

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/avatar.blend -P models/avatar/export.py
/Applications/Blender.app/Contents/MacOS/Blender -b models/avatar/outfits/shell.blend -P models/avatar/export.py
```

`avatar.glb` weighs 850 KB, and an outfit from 430 to 770 KB. Their numbers are on fewer bits, then compressed with Meshopt (`models/lighter.py`, ADR 0021), which needs Node and the packages of the site. Each file has to stay under 1 MB.

Volvic has his own folder, `volvic/`, where a script makes him.

## Where it comes from

- **The body** is that of MakeHuman, as `ara3d-data` 1.4.0 gives it on npm, with its skin, its eyes, its brows and its hair. All of it is under CC0 1.0, free of any condition. Its sliders were set after photos of Rémy.
- **The face is close to his, no more.** A scan of his head takes its place later.
- **The clothes** were cut as patterns around that body, then left to fall on it in a cloth simulation, in the pose of the page. The sneakers were modelled after his own pairs, each drawn after its photos.
- **The tattoos and the prints** were traced from what Rémy wears. His photos and his scan never enter this repository, which is public.

## What the scene relies on

- **The parts, by their names**: `Skin`, `Hands`, `Features` (the eyes, the brows and the hair), `Top`, `Trousers`, `Cap` and `Sneakers`. `scene/skin.ts` and `scene/wardrobeOnBody.ts` ask for them. A file of `outfits/` has the last four only.
- **One pose**, that of `pose.py`. `export.py` puts each part in it, by how much each point follows the joints of the `Joints` armature, then leaves the joints out: no limb moves in the page.
- **Each garment fell in that pose**, which was then taken back from it: it looks odd in Blender, and right once exported. A change in `pose.py` asks for all the clothes to fall again.
- **What is under each point of a garment that the page computes as cloth** (ADR 0022): the attribute `_wall`, which way is out of the body and how far it is, in the pose and in the axes of the page. Only the first outfit has it.
- **How the other garments give**: the attributes `pulled_left`, `pulled_up` and `pulled_front` of its points, in the pose. `export.py` makes a shape of each, and `scene/wardrobeOnBody.ts` mixes them in this order. A point that lies on the body or on the trousers does not move, and no mix of the three takes the cloth through him.
- **No skin under the clothes**: it would come through as they bend. What a garment leaves bare has to be there, so a tank top would need the shoulders back.
- **A garment has two pictures**: its colours, darker where a fold hides the light, and the way its folds and its fabric face. Nothing of it is drawn by the page.
- **The folds of the first outfit** come from a second simulation, four times finer than the model, which only its pictures hold.
- **The hands** have their own points and their own pictures, with their creases, their veins and the shadow between the fingers.
- **The arms have their own picture**: both unrolled, the left one then the right one, with the tattoos in the colour of the skin.
