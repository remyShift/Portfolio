# Wheel model

The wheel that draws a portfolio, with a miniature of each one.

![The wheel at rest, then stopped on the GameBoy, on the door-to-door, on the pile, on the convenience store, on the pendulum, on the reel, on the hello and on the giant](preview.jpg)

- `wheel.blend` is the source, made with Blender 5.3. Edit this file: the parts and the materials are named. The `Wheel` and `Miniatures` collections hold one of each part. `Preview` shows them put together, with copies, and never ships.
- `export.py` writes `public/models/wheel.glb` from it. Run it after every change, and commit both files together.
- `shift24.py`, `pendulum.py`, `reel.py`, `hello.py` and `giant.py` build the miniatures of the convenience store, of the pendulum, of the reel, of the hello and of the giant again, in `wheel.blend`, with the pieces of `miniature.py`. Change these miniatures there and not by hand, which the next run would lose. They need `pnpm build` first, for the typeface of the site, and `shift24.py` a Mac. The other miniatures are edited in Blender.
- `seat.py` makes the seat of a wheel of 7 out of the one of a wheel of 6.
- `preview.jpg` was drawn by three.js from the exported file, not by Blender.

```bash
# Only after a change to shift24.py, and the same with pendulum.py, reel.py, hello.py, giant.py and seat.py:
/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/shift24.py
# After every change:
/Applications/Blender.app/Contents/MacOS/Blender -b models/wheel/wheel.blend -P models/wheel/export.py
```

Without Blender, on Linux for instance, its Python package (`pip install bpy==5.3.1`) runs the same scripts, once `bpy.ops.wm.open_mainfile` has opened `wheel.blend`.

The script joins what moves as one piece, and moves the colours of each miniature into its vertices: a miniature is one material, drawn in one go.

The `.glb` weighs 297 KB, 135 KB gzipped. It has to show before the portfolio behind it, so a new miniature should stay under 20 KB gzipped. Its normals and its colours are written on fewer bits (`KHR_mesh_quantization`), then `export.py` compresses it with Meshopt (ADR 0021), which needs Node and the packages of the site.

## What a scene can rely on

The scene is in `src/wheel/scene/`. A new portfolio adds its miniature and the colour of its seat to `assembleWheel.ts`, and the last image before its page to `shots.ts`.

Axes are those of three.js: x to the right, y up, z towards the visitor. The axle is the origin, the wheel is 6.4 units wide, the ground is at y = -5.06 and the top of the stand at y = 4.01.

| Node                                     | Use                                                                                                      |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `Wheel`                                  | Turns around z. Holds the body, and the seats, miniatures and pegs that the scene adds to it              |
| `Seat_5`, `Seat_6`, `Seat_7`, `Seat_8`   | One seat, at the top of a wheel of 5, 6, 7 or 8. Copied around z                                             |
| `Seat_5_Miniature`, and the same for 6 to 8 | Empty, in its seat: position and scale of the miniature                                                   |
| `Peg`                                    | One peg, at the top. Copied around z                                                                     |
| `Pointer`                                | The tongue, turns around z. Its pivot is the pink bolt                                                   |
| `Stand`                                  | Does not move                                                                                            |
| `Miniature_GameBoy`                      | The console, open. Its origin is the middle of its back                                                  |
| `Miniature_DoorToDoor`                   | The building, three floors. Its origin is the middle of its back                                         |
| `Miniature_Sneakers`                     | Three shoe boxes, piled, with their lids and labels. Its origin is the middle of its back                |
| `Miniature_Shift24`                      | A building of Seoul: the shop, and a floor of bricks over it. Its origin is the middle of its back       |
| `Miniature_Pendulum`                     | The two paints, the rope between them, its tile and a question mark. Its origin is the middle of its back |
| `Miniature_Reel`                         | The film between two reels, turned as on its page. Its origin is the middle of its back                  |
| `Miniature_Hello`                        | The word "salut", a line of blue glass over navy waves. Its origin is the middle of its back                  |
| `Miniature_Giant`                        | Rémy without his head, Volvic under his parachute, the police. Its origin is the middle of its back       |
| `GameBoy_Screen`, `DoorToDoor_Door`      | Empties, in the miniatures: where the camera goes in. Their z axis points out, at the camera              |
| `Sneakers_Box`                           | The same, on the label of the top box, turned a little to the left as the pile is seen                   |
| `Shift24_Door`                           | The same, in front of the doors, at the height of the awning                                             |
| `Pendulum_Rope`                          | The same, on the red paint, with the rope and the pink in a corner                                       |
| `Reel_Film`                              | The same, in front of the middle of the film                                                             |
| `Hello_Line`                             | The same, in the middle of the word                                                                      |
| `Giant_Zip`                              | The same, on the zip, in the middle of the jacket                                                        |

- **Number of seats:** 6 for two, three or six portfolios, 8 for four or eight, 5 for five, 7 for seven. Miniatures repeat around the wheel, so no seat is empty and each portfolio has as many as the others.
- **Pegs:** 24 for 6 or 8 seats, 20 for 5, 21 for 7. The first one is half a gap away from the top: the tongue then rests between two pegs when a seat is at the top.
- **Colour of a seat:** pink `#f9b6ca` for the GameBoy, ivory `#f6ead0` for the door-to-door, sky blue `#a9cdea` for the pile, mint `#b5dcc3` for the convenience store, yellow `#f2d585` for the pendulum, lilac `#c3b4ea` for the reel, periwinkle `#8ea6f0` for the hello, turquoise `#86d3cd` for the giant. The pile is not in the colour of its page: a peach one could not be told from the pink, and Rémy found an orange one too loud beside the pink and the ivory. While the camera goes in, it turns into the background of the portfolio, `#b9b1ac`, `#eee3cf`, `#ffdacc`, `#07080b`, `#c4122f`, `#ffb8d9`, `#14235c` and `#ffc46c`, so that the page is already there. All the seats are one mesh, and each copy has its own colour.
- **Shadows:** only the `basic` ones of three.js. The softer ones turn all the ground dark in the iOS simulator.
- **Enamel:** the thin ring, the pegs, the tongue and the line of the foot are `Ivory`, the cap and the bolt are `Pink`. They were gold, which looked cheap and needed reflections of its own.
