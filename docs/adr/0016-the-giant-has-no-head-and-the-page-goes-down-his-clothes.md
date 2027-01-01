# The giant is drawn by the code, without his head, and the page goes down his clothes

The giant is a portfolio where Rémy is immense and the page goes down along what he wears. It starts at the collar, among the clouds. Scrolling pulls down the zip of the jacket, whose sides fold back on their lining, and a tag hangs there for each project of `PROJECTS`. Under the jacket come the jeans, where each step of `src/content/experiences.json` is a patch sewn on the denim (ADR 0014), then the shoes, where the visitor can write. It answers at `/fr/giant` and `/en/giant`, and its name in the code is `giant`.

The look is realistic: worn leather, metal teeth, a printed lining, embroidered denim, the light of a sunset. Rémy chose it on 31 December 2026, between two renderings of the same puffer jacket, one realistic and one drawn with ink. He also decided that the head is never shown. The frame cuts above the collar.

Everything is drawn by the code, in React Three Fiber (ADR 0006). A side of the jacket is a flat piece of fabric, given by how far a point is from the zip, how high it is and how thick the fabric is there. The shader lays it on the chest, then rolls it back around the edge of the opening. The teeth, the ribbon and the pockets are given the same way, so they follow the fabric without anything to animate them. The folds are worked out once, when the page opens, as a relief that gives both the shape and the light.

The zip is the idea of the Unzipped template of Folitox, which Rémy likes. Ours is the whole body: opening the jacket takes at most half of the page, and the way down goes on to the ground.

The words come first: the page is its text version, in the order of the clothes, until the scene covers it.

## Considered Options

- **The same jacket drawn with ink:** rejected by Rémy. The door-to-door portfolio is already drawn with ink, and this rendering draws the scene twice at each image.
- **A flat drawing in SVG, as in the first mock-up:** rejected. Rémy asked for something more realistic, and large SVG filters are slow on a phone.
- **The head of Rémy, with a beanie and glasses:** rejected by Rémy. Out of the frame, he looks taller, and a realistic face that misses is worse than none.
- **A jacket modelled in Blender, as Volvic (ADR 0012):** not done for now. The opening follows the scroll continuously, which a model would need a skeleton or many shapes for, and the rows of the jacket are regular enough to be computed.
- **A wardrobe that changes with each project:** left to the fitting room, another portfolio.

## Consequences

- The clothes are those of Rémy, from photographs that he gives. They stay out of the repository, which is public.
- What the visitor sees of the giant is decided by the domain, from the scroll: which piece of clothing is in view, how far the zip is open. It is plain TypeScript, built with tests (ADR 0004).
- The relief is computed in the browser of the visitor. How long it takes, and how smooth the scene is, has yet to be measured on a real iPhone, before the jeans are built.
- An experience added to `experiences.json` is one more patch, so the jeans get longer with the career.
- The giant joins the wheel once it is finished (ADR 0011).
