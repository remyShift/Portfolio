# The fitting room dresses an avatar for each project

An avatar of Rémy floats in the middle of a pale room, in front of his first name in very large letters. His projects turn around him. From one project to the next, a red line goes down over him, as a scanner would, and leaves him in another outfit, from the hat to the sneakers. Rémy likes to dress, and it is what this portfolio says of him before a word is read. It answers at `/fr/fitting-room` and `/en/fitting-room`, and its name in the code is `fitting-room`. Rémy chose it among ten mock-ups on 31 December 2026, for its art direction, after asking for portfolios that are more classic to go through.

So the page is a classic one. It scrolls down eight stops: his name, the five projects of `src/content/projectPeriods.ts` from the latest, the career, then the contact. Each stop has its outfit in `wardrobe.ts`. Between two stops, `scanner.ts` says where the line is: it only goes down in the middle of the way, so that each outfit can be looked at before it goes. A visitor who asked for less motion goes from outfit to outfit at once. A button switches gravity off, and lets everything float away.

A trap beat plays behind, once the visitor asks for it. Like the music of the other portfolios, it is written as notes and played with Web Audio, without any file.

The words are in the HTML, in `TextVersion.tsx`, in the order of the visit (ADR 0002). They say what the avatar wears too, at every stop but the first, which only says who he is: Rémy found it was noise there. The same words are laid over the scene, where only those of the stop in view show, and the focus of the keyboard brings its stop. Without the scene, or without JavaScript, they are a page to read.

The scene is drawn with React Three Fiber (ADR 0006). The avatar is made in Blender (`models/avatar`): the free body of MakeHuman, set after photos of Rémy, and clothes that fell on it in a cloth simulation. His head will come from a scan, and has a face close to his until then. One body wears the garments of every outfit. The avatar comes dressed for the first stop, and each other outfit is a file of its own. `rack.ts` loads it as the visitor comes near its stop, and frees it once they are past the next one, because a phone could not hold them all. The avatar keeps what it wears until the next outfit is there. The avatar and each outfit stay within 1 MB compressed.

The avatar has one pose for the whole page, in the middle of a jump, its arms open under its shoulders and its knees bent. No limb moves: it floats, turns a little and turns over in one piece. Each garment fell once on the body in that pose, so its cloth hangs and gathers as on a real jump, and two pictures hold what its points cannot: the shadow of its folds, and the way they face. `models/avatar/pose.py` is the pose, and the models are exported in it, without joints.

The cloth moves on a body that does not. What follows is being replaced, outfit by outfit, by a cloth that the page computes (ADR 0022). Once a garment had fallen, the same simulation pulled it to the left, up and to the front, and the model keeps how far each of its points went, as three shapes. `sway.ts` says how hard the clothes are pulled, by the air of the room, by the avatar when it turns, and by the page when it goes down, and the graphics card mixes the three shapes. So the sleeves and the bottom of the trousers swing as they would, a little after what pulls them, and a belt, a collar or a cuff holds. The line of the scanner is a plane that cuts the materials of the two outfits, each on its side.

Volvic, the cat of Rémy, floats by his legs at the start of the visit, and leaves before the first project. He is as true to life as the avatar, where the one of the pile is a drawing (ADR 0012): `models/avatar/volvic` melts round shapes into one skin, draws his coat hair by hair in one picture, and lets a few thousand hairs stand out of it. He has nine bones, for his tail, his paws and his head. He comes after the avatar, and nothing waits for him.

From the first project to the last, all the pictures of the projects turn around him and never stop: high behind him, in front of his shins on their way back, and clear of the words. The one that is read grows as it comes beside him, and each scroll to another stop brings its picture there. Who prefers less motion has them still.

When the page opens at its start, the pictures of the projects fly out of the middle, then the avatar comes from there as it turns to face the visitor, and Volvic walks in last. The words are there from the start, and wait for nothing. With a mouse, the avatar turns a little to where it points, and the mouse cuts through him: it tears squares off the image, pushes them its way, leaves holes behind, and everything slides back in about a second. The image is copied once it is drawn, and a sheet over the whole screen draws the torn squares from that copy, only while there are some. A finger has none of it, since it scrolls the page and covers what it touches.

The music waits for a press, as a browser asks. With a mouse, an invitation follows the arrow until the music has been heard once, and a click anywhere in the room starts it. The button to stop it comes then. On a phone and for the keyboard, the button is there from the start.

The room is drawn with two dots for one of the page, on each side. `sharpness.ts` goes down to one and a half when the images come too slowly: on a phone, a fluid movement is worth more than fine dots.

## Considered Options

- **The avatar in the clothes of a giant that the page climbs down:** kept, but as another portfolio (ADR 0016).
- **A scan of Rémy, dressed:** rejected. The body and the clothes come as one skin, so an outfit cannot be changed: each would be a scan of its own, in the same pose, and too heavy for a phone. Rémy chose a sculpture, with a scan of his head only.
- **A body sculpted by a script from rough shapes:** built first, then replaced. Its arms were right, but nobody would have known Rémy in it, and its clothes looked inflated. Rémy asked for Blender, to work on the likeness image after image.
- **A pose for each stop, and limbs that move on their way to the next one:** built first, then replaced, twice. Cloth that fell with the arms and the legs straight stretched in every pose. Cloth that fell in the pose of its stop was right there, but tore or looked frozen as soon as the limbs left it, and springs on its hems did not hide that. Rémy asked for one pose that does not move.
- **The grain of the fabrics drawn by the page:** built first, then replaced. At its real size, a weave is finer than a point of the screen. Larger, it looks like another fabric.
- **Naming each outfit, with its colours:** built first, then removed. Rémy found it noise: the avatar shows what it wears.
- **Cloth that follows the simulation everywhere:** built first, then replaced. The whole top slid up and stretched on the chest, like rubber, and the arms came through the sleeves. Cloth is heavy: where it lies on him it holds, and only what hangs swings, as far as the room around him allows.
- **Its arms up in the air:** built first, then replaced. They pulled the whole top towards the neck, which gathered in rolls across the chest. Under the shoulders, the arms leave a top almost as it was sewn.
- **Clothes that keep the shape they fell in:** built first, then replaced. Rémy found them stiff, above all the sleeves and the bottom of the trousers.
- **A simulation of the cloth in the page:** rejected here, then done another way (ADR 0022). Eight thousand points that push each other and the body would take a phone all the time it has for an image.
- **All the outfits in one model:** rejected. It would be 4 MB compressed before the first image.
- **A recording for the music:** rejected, as for the convenience store (ADR 0013). It weighs far more than notes, and its rights would have to be bought.
- **A trail found by casting a ray at each move:** rejected. It would look through forty thousand triangles at each move of the mouse, when the graphics card already knows which dot of the screen is the avatar.
- **Red squares lit on the avatar under the mouse:** built first, then replaced. Rémy wanted the mouse to act on the model, and a colour laid over it does not.
- **The picture of a project that waits beside the avatar for its stop:** built first, then replaced. Rémy wanted them all to turn around him, all the time.
- **The Volvic of the pile, laid in the room:** rejected. Rémy wants his cat in the style of each portfolio, and a smooth cat beside true fabrics looks like a mistake.
- **A cap on Volvic, the same as the avatar, at every stop:** built first, then removed: Rémy found it horrible, and the start of the visit is enough for him.

## Consequences

- A new project is one more stop, and needs its outfit: TypeScript refuses a stop without one, and a test refuses one without its model.
- The pose belongs to its clothes: a change in `pose.py` asks for all of them to fall again.
- All the clothes are those of Rémy, after his photos.
- The portfolio is built in production, at its own address, before the wheel can give it, as the pile was (ADR 0011).
- The avatar never stops floating, so the scene draws at every image while the tab is in view, except for a visitor who asked for less motion.
