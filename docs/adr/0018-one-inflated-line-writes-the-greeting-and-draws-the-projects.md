# One inflated line writes the greeting and draws the projects

The greeting is a portfolio where a single inflated line draws everything. On arrival it writes a word, waits, erases it and starts again in another language, as a new Apple device does: French, English, Korean, Spanish, Italian and Japanese, the language of the visitor first. As the page scrolls, the line twists into the drawing of each project of `PROJECTS`, then into stairs with a step for each part of the career (ADR 0014). It ends on a greeting again, because « salut » is also how people part in French. It answers at `/fr/hello` and `/en/hello`, and its name in the code is `hello`.

The line is a domain, in plain TypeScript. A word or a drawing is a list of strokes, and every one of them becomes the same number of beads, so any of them can turn into any other. A bead without ink is where the pen is lifted: that is how one line writes Korean and Japanese, which take several strokes. The scene only inflates the beads into a tube, in React Three Fiber (ADR 0006).

A drawing has details, which the same line draws after the rest, half as thick: the notes linked in the book, the bubbles of the bottle, the earring of the goblin. Under the stairs of the career it draws Volvic, the cat of Rémy, asleep. He opens his eyes when the ball reaches the last step. Drops of the same matter lie over the waves and go up with the page. Rémy asked for them on 1 January 2027: the page felt empty in places.

Behind it, the wall is made of inflated waves, welded along their edges. Their seams, their creases and their grain are worked out by the shader at each point of the wall, without any image, so nothing repeats however long the page is.

There are three colours, and the visitor changes them on the page: liquid glass on navy, which the page opens with, silver on orange, and a clear bubble on metal. The glass works out the waves behind it again, bent, in its own shader: a second image of the whole scene, as three.js does it, would be paid twice by a phone. Rémy chose the waves on 31 December 2026. Glass and the bubble replace red on lavender blue and cobalt on chalk, which he liked less once on the site.

The page is its own text version. Each section fills the screen and leaves room for its drawing, and the scene stays behind them, so what is read is the same with or without it.

On the wheel it has a periwinkle seat, and with seven portfolios the wheel has seven seats, one for each. Its miniature is the word "salut", in blue glass over the navy waves, where the page writes its first word. It is the same for everyone: an English visitor goes in through "salut" and reads "hello", and a visitor who picked another colour before goes in through the blue one.

## Considered Options

- **A font, extruded:** rejected. A letter would be a shape and not a line, so it could neither be written nor turn into something else.
- **A wall of quilted diamonds:** rejected by Rémy, who feared that it would look repetitive.
- **A stretched canvas or a coat of plaster behind the line:** rejected by Rémy, who compared the three.
- **Waves painted in an image:** rejected. The image shows where it repeats on a long page, and it has to be large to stay sharp.
- **Pink, as in the first mock-up:** rejected by Rémy.
- **A single colour:** rejected by Rémy, who prefers to let the visitor choose.

## Consequences

- A new project needs its drawing in `drawings.ts`: TypeScript refuses a project without one.
- The Korean and the Japanese were drawn by hand by someone who does not write them. Rémy kept them on 1 January 2027 without anyone who does having read them, so a badly drawn letter may still be there.
- The tube is built again at each image while the line moves. How smooth it is has yet to be measured on a real iPhone.
