# The giant

Rémy as a giant, from his collar to the city at his feet, without his head (ADR 0016).

![The giant at the collar, at the top of his jeans and at his shoes, over Lyon](preview.jpg)

`build.py` makes it all in Blender and writes `public/models/giant.glb`. There is no `.blend` to edit: change the scripts, run them, and commit the `.glb` with them.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P models/giant/build.py -- --drapes /tmp/drapes
```

Without Blender, `pip install bpy` in a virtual environment does the same with `python models/giant/build.py`.

The simulation is the longest part. `--drapes` keeps what it gives in a folder and takes it back the next time: delete the file of a garment there after a change to its shape.

## What each script does

| Script                              | What it makes                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------- |
| `body.py`                           | The body under the clothes, which nobody sees: the fabrics fall on it               |
| `drape.py`                          | The fall of a fabric, with the cloth simulation                                     |
| `jacket.py`, `hoodie.py`, `jeans.py` | The clothes, cut larger than the body, which makes their folds                      |
| `shoes.py`, `city.py`               | The shoes, and Lyon: the two rivers, Fourvière, the Part-Dieu, the roofs             |
| `paint.py`, `prints.py`, `flowers.py` | The images of the fabrics: leather, lining, plaid, denim and its flowers            |
| `shapes.py`                         | The grids, tubes and blocks that the rest is made of                                |

`models/lighter.py` then writes the numbers on fewer bits, which three.js reads without a decoder.

## What the scene relies on

- **The sides of the jacket are flat.** Their points say how far from the zip, how high and how thick, and `scene/panels.ts` lays them on the chest. They keep every point: a side with fewer of them showed its edges as it rolled.
- **The names of the pieces.** `scene/outfit.ts` finds the sides of the jacket, the city and the clothes by name, and `scene/patches.ts` sews the patches on `Jeans`.
- **The flowers leave room for the patches.** `flowers.py` and `scene/patches.ts` agree on where the patches are.

The clothes are those of Rémy, modelled from his photographs, which are not in the repository.
