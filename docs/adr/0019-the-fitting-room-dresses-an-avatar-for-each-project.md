# The fitting room dresses an avatar for each project

An avatar of Rémy floats in the middle of a pale room, in front of his first name in very large letters. His projects turn around him. From one project to the next, a red line goes down over him, as a scanner would, and leaves him in another outfit, from the hat to the sneakers. Rémy likes to dress, and it is what this portfolio says of him before a word is read. It answers at `/fr/fitting-room` and `/en/fitting-room`, and its name in the code is `fitting-room`. Rémy chose it among ten mock-ups on 31 December 2026, for its art direction, after asking for portfolios that are more classic to go through.

So the page is a classic one. It scrolls down eight stops: his name, the five projects of `src/content/projectPeriods.ts` from the latest, the career, then the contact. Each stop has its outfit in `wardrobe.ts`. Between two stops, `scanner.ts` says where the line is: it only goes down in the middle of the way, so that each outfit can be looked at before it goes. A visitor who asked for less motion goes from outfit to outfit at once. A button switches gravity off, and lets everything float away.

A trap beat plays behind, once the visitor asks for it. Like the music of the other portfolios, it is written as notes and played with Web Audio, without any file.

The words are in the HTML, in `TextVersion.tsx`, in the order of the visit (ADR 0002). They say what the avatar wears too: it is part of what the page tells. The same words are laid over the scene, where only those of the stop in view show, and the focus of the keyboard brings its stop. Without the scene, or without JavaScript, they are a page to read.

The scene is drawn with React Three Fiber (ADR 0006). The avatar is made in Blender (`models/avatar`): the free body of MakeHuman, set after photos of Rémy, and clothes that fell on it in a cloth simulation. His head will come from a scan, and has a face close to his until then. One body wears the garments of every outfit, which bend with its joints. The avatar comes dressed for the first stop, and each other outfit is a file of its own. `rack.ts` loads it as the visitor comes near its stop, and frees it once they are past the next one, because a phone could not hold them all. The avatar keeps what it wears until the next outfit is there. The avatar and each outfit stay within 1 MB compressed.

The folds are made before, and stay as they fell. Each garment fell on the body in the pose of its stop, so that its cloth hangs, gathers on a raised thigh and keeps its length, in place of being bent by force from a body that stands straight. The pose is then taken back from it, and the joints of the scene give it again. Two pictures hold what its points cannot: the shadow of its folds, and the way they face. The weight is added in the page: springs hold the hem of the top, the sleeves and the ends of the trousers, which trail behind the body, hang towards the ground when a leg is raised, and swell once gravity is off. The graphics card bends each garment from those five springs. The line of the scanner is a plane that cuts the materials of the two outfits, each on its side.

Volvic, the cat of Rémy, floats by his legs, and wears the cap of each outfit, smaller: the line of the scanner changes it too, and he turns over without gravity. He is as true to life as the avatar, where the one of the pile is a drawing (ADR 0012): `models/avatar/volvic` melts round shapes into one skin, draws his coat hair by hair in one picture, and lets a few thousand hairs stand out of it. He has nine bones, for his tail, his paws and his head. He comes after the avatar, and nothing waits for him.

The room is drawn with two dots for one of the page, on each side. `sharpness.ts` goes down to one and a half when the images come too slowly: on a phone, a fluid movement is worth more than fine dots.

## Considered Options

- **The avatar in the clothes of a giant that the page climbs down:** kept, but as another portfolio (ADR 0016).
- **A scan of Rémy, dressed:** rejected. The body and the clothes come as one skin, so an outfit cannot be changed: each would be a scan of its own, in the same pose, and too heavy for a phone. Rémy chose a sculpture, with a scan of his head only.
- **A body sculpted by a script from rough shapes:** built first, then replaced. Its arms were right, but nobody would have known Rémy in it, and its clothes looked inflated. Rémy asked for Blender, to work on the likeness image after image.
- **One fall for every pose, with the arms and the legs straight:** built first, then replaced. Each pose stretched the cloth and its prints, tore the top over a raised thigh, and left no fold where a body bends. Rémy saw it at once.
- **The grain of the fabrics drawn by the page:** built first, then replaced. At its real size, a weave is finer than a point of the screen. Larger, it looks like another fabric.
- **A simulation of the cloth in the page:** rejected. Eight thousand points that push each other and the body would take a phone all the time it has for an image.
- **All the outfits in one model:** rejected. It would be 4 MB compressed before the first image.
- **A recording for the music:** rejected, as for the convenience store (ADR 0013). It weighs far more than notes, and its rights would have to be bought.
- **The Volvic of the pile, laid in the room:** rejected. Rémy wants his cat in the style of each portfolio, and a smooth cat beside true fabrics looks like a mistake.

## Consequences

- A new project is one more stop, and needs its outfit: TypeScript refuses a stop without one, and a test refuses one without its words or its model.
- A pose belongs to its clothes: one that changes asks for them to fall again.
- All the clothes are those of Rémy, after his photos.
- An arm is never raised over its shoulder: its sleeve would tear. The elbow does the rest.
- The portfolio is built in production, at its own address, before the wheel can give it, as the pile was (ADR 0011).
- The avatar never stops floating, so the scene draws at every image while the tab is in view, except for a visitor who asked for less motion.
