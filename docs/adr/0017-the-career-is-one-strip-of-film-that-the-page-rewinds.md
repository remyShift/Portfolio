# The career is one strip of film that the page rewinds

One of the five portfolios started on 31 December 2026 is a strip of film between two reels, drawn by the code. The whole career is on it, one frame for each project and each step of `src/content/experiences.json` (ADR 0014), from today back to the first door in 2020. Scrolling the page rewinds it: the date goes back month by month, one reel empties, the other fills, and the page takes the colours of the frame in view. The film ends on "À suivre" and the address to write to. It answers at `/fr/reel` and `/en/reel`, and its name in the code is `reel`. Rémy approved the mock-up on 31 December 2026.

The order comes from the months, as everywhere the career is told. A project made at a school has no step of its own: its frame comes at the end of that school, just before it on the way back. A project shows its picture on the film, a step shows a few letters as large as the frame. An experience added with the form gives one more frame, in colours kept for it, with its title as its letters, without touching the code.

The film is wound by the computer rather than in a shader. For each row of points, `winding.ts` says where the film is: flat in front of the visitor, then around a reel, one thickness closer to the core at each turn. The radius of a roll comes from the length of film that is on it, so what leaves one reel fills the other. It is plain TypeScript, tested without a scene, and the scene copies it into its points at each image.

A button lets the film rewind by itself, by scrolling the page. It stops as soon as the visitor scrolls, touches the page or asks for a frame. The arrows go from frame to frame. A press on the frame in view, or its button, tells its story over the whole screen. A visitor who asked for less motion sees the film go straight from one frame to the next, without bending.

Volvic, the cat of Rémy, is printed on the film in flat colours, like the letters he plays with. He takes another pose on each frame that has letters: he sleeps on the name of Rémy, drops the full stop of the second "NON." at 42, and walks out of the last frame. `volvic.ts` says which pose goes where, and `letterLayout.ts` leaves him the room.

On the wheel it has a lilac seat, and with six portfolios the wheel has six seats, one for each. Its miniature is the first image of the page: the film between its two reels, at the same angle, so that the page takes its place when the camera goes in.

## Considered Options

- **The winding in a shader, as in the mock-up:** rejected. It is faster, but the rule that says where the film is could not be tested, and a press on a frame would have to compute it a second time. On the computer it takes about a millisecond for fourteen frames, measured on 31 December 2026 in Chromium.
- **A film as thin as a real one:** rejected. Fourteen frames would make a roll too thin to be seen filling or emptying.
- **From the first step to today:** rejected. A visitor who leaves early has seen the latest projects.
- **Photographs of the early years:** not there yet. The letters stand for them, and a picture can take their place later.
- **The model of Volvic (ADR 0012) asleep on the upper reel:** tried, then removed on 1 January 2027. Rémy found that it was the cat of the other portfolios, put there, and not one of this world.
- **A tune, or videos on the film:** left out of the first version.

## Consequences

- The scene draws only while something moves: the film at rest costs nothing.
- The pictures of the projects go through the image optimizer of Next.js, since two of the files weigh more than a megabyte.
- A new step has the colours of any new step, until `looks.ts` and the letters of `words/` name it. A test holds every pair of colours to a readable contrast.
- The strip starts on the day the page is made, which is every hour (ADR 0009).
