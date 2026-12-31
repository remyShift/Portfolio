# The pendulum answers questions, and its page is its text

This portfolio sells what Rémy can bring to a client. A string hangs from the top of the screen and cuts it in two. As the page scrolls, it swings one way to ask what a client asks, and back to answer: a few words, a fact that proves them, and three things that the client gains. There are six questions, and the last one, "Tu es libre quand ?", leads to the email address. On the home page the string swings by itself, between "Demande à Rémy" and four needs that take turns, and the visitor can catch its tile and throw it. For who prefers less motion it hangs straight and still, with the call on one half of the screen and the four needs on the other. It answers at `/fr/pendulum` and `/en/pendulum`, and its name in the code is `pendulum`. Rémy approved the mock-up on 31 December 2026, and asked for questions and answers rather than a list of projects.

Every answer is a fact of `src/content/` told in the words of this portfolio (ADR 0003), never a promise. The questions keep the same pink, and each answer has its own colour. All of them are thick paint, with the relief of the brush: Rémy chose it among three mock-ups, with canvas and screen print, because the flat colours of the first one looked poor. One grey picture that repeats, `public/assets/img/paint.webp`, gives that relief to every colour, through `mix-blend-mode: overlay`.

There is no 3D here, so no text version either. The questions and the answers are ordinary HTML, written by the server in the order they are read, and that same HTML is what the string uncovers. Without JavaScript, they follow each other down the page. The string, its tile and the cut are CSS, moved by a domain in plain TypeScript.

On the wheel it has a yellow seat, and with five portfolios the wheel has five seats, one for each. Its miniature is the page in small: the two paints, the rope that leans between them, the tile and a question mark. The page has no canvas to tell the wheel that it can leave, so it says so itself, with `src/scene/pageArrival.ts`.

## Considered Options

- **A scene of three.js, as in the other portfolios:** rejected. A string, a tile and two flat sides need no camera and no light, and without them the page sends 160 kB of JavaScript, when the other portfolios send about 410.
- **A `TextVersion.tsx` beside the scene, as in the other portfolios (ADR 0002):** rejected. It exists because a canvas cannot be read. Here it would say everything twice.
- **Canvas, or screen print, as the material:** shown to Rémy on 31 December 2026, who chose the paint.
- **A texture for each colour:** rejected. Six pictures to download, for a relief that is the same.
- **A `clip-path` for the cut:** the first version. The browser painted the whole screen again for each image of the swing, letters and paint included, and Rémy saw it stutter on his phone and on his computer. Each side is now half of the plane, which turns with the rope, and what it holds turns back: the browser paints it once, then only moves it.
- **The projects one after the other:** rejected by Rémy. A portfolio has to say what a client gets from it.

## Consequences

- Nothing here can fail to be drawn, so the page never shows the `unavailable` message of its namespace.
- A new fact does not appear by itself: someone has to decide which question it answers. An experience added to `experiences.json` (ADR 0014) changes nothing here.
- What is on neither side of the string must stay readable by a screen reader, and a link reached with the Tab key must bring its answer on screen.
- `mix-blend-mode` over a whole screen has a cost, so the paint is a layer of its own, apart from the words. Nothing in it may change while the rope moves.
