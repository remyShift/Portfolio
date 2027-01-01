# The giant

Rémy as a giant, from his collar to the city at his feet, without his head (ADR 0016).

![The giant at the collar, with his jacket open, on his jeans and at his shoes, over Lyon](preview.jpg)

![The helicopter of the police turns around him, and Volvic comes down under his parachute until Lyon](visitors.webp)

`build.py` makes it all in Blender and writes `public/models/giant.glb`, what the collar shows, `public/models/giant-visitors.glb`, who flies around him, and `public/models/giant-rest.glb`. There is no `.blend` to edit: change the scripts, run them, and commit the three `.glb` with them.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/giant/build.py -- --drapes /tmp/drapes
```

Without Blender, `pip install bpy` in a virtual environment does the same with `python models/giant/build.py`.

The simulation is the longest part. `--drapes` keeps what it gives in a folder and takes it back the next time: delete the file of a garment there after a change to its shape.

The page shows a picture of him until the model is there: `public/assets/img/giant/wide.webp` and `upright.webp`. They are the canvas alone at the collar, in a window of 2880 by 1200 and of 1436 by 1200, with reduced motion and without who flies around him, whose place depends on the screen. Take them again after a change to the jacket, or he will change as the scene comes.

## What each script does

| Script                              | What it makes                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------- |
| `body.py`                           | The body under the clothes, which nobody sees: the fabrics fall on it               |
| `drape.py`                          | The fall of a fabric, with the cloth simulation                                     |
| `jacket.py`, `hoodie.py`, `jeans.py` | The clothes, cut larger than the body, which makes their folds                      |
| `shoes.py`, `city.py`               | The shoes, and Lyon: the two rivers, Fourvière, the Part-Dieu, its name in red letters |
| `volvic.py`, `helicopter.py`        | Who comes to see him: Volvic under his parachute, with the shapes of `models/volvic`, and the police |
| `paint.py`, `prints.py`             | The images of the fabrics: leather, lining, plaid                                   |
| `denim.py`, `flowers.py`, `leg.py`  | The threads of the denim, where it is worn, its seams, and the flowers sewn on it   |
| `shapes.py`                         | The grids, tubes and blocks that the rest is made of                                |

`models/lighter.py` then writes the numbers on fewer bits, and compresses the file with Meshopt (ADR 0021). That last step runs `scripts/compress-model.mjs`: it needs Node, and `pnpm install` first.

## What the scene relies on

- **The hands are in pockets that do not open.** They are low enough for the zip to leave them alone: a pocket lies on its side of the jacket, and a hand does not follow it.
- **The sides of the jacket are flat.** Their points say how far from the zip, how high and how thick, and `scene/panels.ts` lays them on the chest. They keep every point: a side with fewer of them showed its edges as it rolled.
- **The names of the pieces.** `scene/outfit.ts` finds the sides of the jacket and what is sewn to them, the city and the clothes by name, and `scene/patches.ts` sews the patches on `Jeans`.
- **The fabric of a leg starts on its inner side.** Its images do not meet again there: a seam covers the place, and nothing shows on the front.
- **The denim is a small image that repeats.** Where it is worn is in the colours of its points, so the threads stay sharp on a large screen.
- **The flowers are pieces of fabric laid on the denim**, not a print: they have their own relief and throw a shade. The patches lie over them.
- **What is sewn on a fabric is baked last** (`sewn`), or it would darken what it lies on: the embroidery of the hoodie once turned it black underneath.
- **The helicopter looks towards +z and is 1 long.** `scene/visitors.ts` knows where its mast and its lamp are.
- **The flowers leave room for the patches.** `flowers.py` and `scene/patches.ts` agree on where the patches are.

The clothes are those of Rémy, modelled from his photographs, which are not in the repository.
