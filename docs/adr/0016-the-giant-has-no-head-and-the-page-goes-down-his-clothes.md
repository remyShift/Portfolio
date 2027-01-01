# The giant has no head, and the page goes down his clothes

The giant is a portfolio where Rémy is immense and the page goes down along what he wears. It starts at the collar, among the clouds. Scrolling pulls down the zip of the jacket, whose sides fold back on their lining, and a tag hangs there for each project of `PROJECTS`. Under the jacket come the jeans, where each step of `src/content/experiences.json` is a patch sewn on the denim (ADR 0014), then the shoes, where the visitor can write. It answers at `/fr/giant` and `/en/giant`, and its name in the code is `giant`.

The look is realistic: worn leather, metal teeth, a printed lining, embroidered denim, the light of a sunset. Rémy chose it on 31 December 2026, between two renderings of the same puffer jacket, one realistic and one drawn with ink. He also decided that the head is never shown. The frame cuts above the collar.

His clothes are made ahead of time, by scripts that run Blender in `models/giant/`. The cloth simulation drops each fabric on a body, with more fabric than the body needs: that is what makes its folds. The same scripts paint the leather, weave the denim, sew the flowers over it as pieces of their own, and build the city at his feet, which is Lyon. They make who comes to see him too, and write three files in `public/models/`, with nothing to compute in the browser. At first the jacket was computed when the page opened. On the mock-ups, a simulated fabric looked more real, which is what Rémy asked for.

The two sides of the jacket stay open to the code. In the model they are flat pieces of fabric, given by how far a point is from the zip, how high it is and how thick the fabric is there. The shader lays them on the chest, then rolls them back around the edge of the opening. The teeth, the ribbon and the lining are given the same way, so they follow the fabric without anything to animate them.

What changes with the content is printed by the site, in the language of the visitor: the tags, the patches and the note at the shoes. Over each of them lies a real link or a real button, without any colour, which follows what it covers from one image to the next. A press, the keyboard, a new tab and a screen reader all work as on any page, and the scene never asks what is under the pointer.

He is not alone: Volvic, the cat of Rémy, comes down with the page under a parachute, and lands on the name of Lyon, while a helicopter of the police turns around the neck where a head should be, and lights him. Rémy asked for both on 1 January 2027. Volvic asleep on the letters, which was the model of ADR 0012 as it is, looked put there at random. This one has the same shapes and the same coat, in a pose of his own, and his canopy is cut in the gingham of the hoodie. Where they fly is decided by `scene/flights.ts`, from the scroll and the time: never through him, never over what there is to read at a stop. He fills a phone held upright, and beside him both were out of view from the first tag to the shoes: there, `flightsOnAPhone.ts` keeps them under the tag, then Volvic between both legs. The helicopter goes around his neck and his legs there too, which Rémy missed once it only hovered: it lingers before him, hurries where the screen does not show it, and comes back behind him over his shoulders or between his legs. They fly in from out of the screen once he is there: the picture that waits for the scene does not hold them, and they popped up. `takeOff.ts` makes them wait until the images follow each other without a jerk, since a flight shows each image that comes late.

The zip is the idea of the Unzipped template of Folitox, which Rémy likes. Ours is the whole body: opening the jacket takes at most half of the page, and the way down goes on to the ground.

The words come first: the page is its text version, in the order of the clothes. The scene covers it when it is ready, and a browser without 3D keeps it.

## Considered Options

- **The same jacket drawn with ink:** rejected by Rémy. The door-to-door portfolio is already drawn with ink, and this rendering draws the scene twice at each image.
- **A flat drawing in SVG, as in the first mock-up:** rejected. Rémy asked for something more realistic, and large SVG filters are slow on a phone.
- **The head of Rémy, with a beanie and glasses:** rejected by Rémy. Out of the frame, he looks taller, and a realistic face that misses is worse than none.
- **Everything computed in the browser:** how the first mock-ups worked. Rejected once the jeans came: folds made of waves look drawn, and a simulation is too long to run on a phone.
- **A jacket opened by a skeleton or by shapes, in Blender:** rejected. The opening follows the scroll continuously, and flat pieces laid by the shader do it with one number.
- **Presses found by casting a ray in the scene:** rejected. It would take a second way in for the keyboard and for screen readers.
- **A wardrobe that changes with each project:** left to the fitting room, another portfolio.

## Consequences

- The clothes are those of Rémy, from photographs that he gives. They stay out of the repository, which is public.
- What the visitor sees of the giant is decided by the domain, from the scroll: which piece of clothing is in view, how far the zip is open. It is plain TypeScript, built with tests (ADR 0004).
- The model weighs 2.9 MB, 2 MB as the site sends it, compressed with Meshopt (ADR 0021), and comes in three files. `giant.glb` holds what the collar shows, a quarter of it, and the page asks for it before the code of the scene. `giant-visitors.glb`, asked for at the same time, holds Volvic and the police, with half of their triangles: in the last file, they waited for clothes that nobody saw yet, and Rémy found them long to come. `giant-rest.glb` comes after the first image, and is only sent to the graphics card once they have flown in, or as soon as the page scrolls: until it is there, the visitor stays at the collar, wherever the page is scrolled. In one file, Rémy still found him long to appear. The top of the jeans is in both: a phone shows it at the collar.
- A browser keeps all three until they change (ADR 0020): the next visit asks for nothing.
- The page shows a picture of him from the same place until he comes, half a second after the page on a slow connection: without it, Rémy found him long to appear. The picture has to be taken again when the jacket changes.
- Who flies around him throws no shadow on him: most of the time nobody is in view to explain a dark spot on his clothes.
- The city is read from any screen: a screen that is nearly square is framed as a phone, and the name of Lyon stands in red letters where each one sees it. Rémy did not recognise it from Fourvière and the towers alone.
- How long the model takes, and how smooth the scene is, has yet to be measured on a real iPhone.
- A change to a fabric needs Blender: change the scripts, run them, and commit the model with them.
- An experience added to `experiences.json` is one more patch, so the jeans get longer with the career.
- The giant is on the wheel since 1 January 2027. Its miniature, `models/wheel/giant.py`, shows the jacket shut, with Volvic and the police around it.
