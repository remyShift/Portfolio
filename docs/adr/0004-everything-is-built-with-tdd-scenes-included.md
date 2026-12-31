# Everything is built with TDD, scenes included

Every feature, refactor and bug fix is built with TDD, in the domain and in the scenes: red, green, refactor, in short cycles where each test asks for the next bit of design. TDD is the way the code gets written, not a rule about which file comes first. Writing a batch of tests and then the code that satisfies them skips the part that matters, the refactoring and what it reveals about the design.

The domain comes first, because it holds the decisions. It is what stays true whatever the portfolio looks like: which portfolio a visitor gets and when the wheel turns, the projects and the career in both languages, the rules of the contact form, and the state behind a scene (what a GameBoy button does on each screen, which floor the character is on, what the till prints). It is plain TypeScript, with no React and no three.js. A scene reads that state, draws it, and sends back what the visitor did.

A scene is built with TDD too: what it holds for a given state, where things stand, what answers a press, how far something has moved after a given time. The test reads the objects of the scene, never its pixels. Whether the result is beautiful, readable and smooth is still judged by eye, on a phone first: that look is the last link of the chain, after the tests, and no change that shows is done without it.

Decided on 31 December 2026. Until then only the domain was built with TDD, and scenes were checked by eye alone. That rule had itself replaced the one of 13 July 2026, under which features shipped without tests.

## Considered Options

- **Keeping tests optional:** rejected. The site is about to be taken apart and joined by other portfolios, with much of the code written by an agent.
- **TDD on the domain only:** the rule until 31 December 2026, dropped. A scene could break without any test to say so.
- **An end-to-end suite in the browser:** rejected. This is mostly front end, soon in 3D: such a suite would be slow, break on every visual change, and say little about what matters. Comparing pages with the live site by hand, when a refactor must change nothing, does that job.
- **A coverage target:** rejected. It rewards tests that assert nothing.

## Consequences

- The contact form named above left with the GameBoy drawn in CSS, on 16 December 2026: visitors write by email.
- A decision found inside a component or a render loop moves to the domain before it grows.
- Components, cameras and animations get tests as they are written or changed. The scenes built before 31 December 2026 have none: a change to one starts with a test of what it changes.
- A scene is tested without a browser, so without WebGL. `@react-three/test-renderer` does that for React Three Fiber; it is not installed yet, and comes with the first scene test.
- What a shader paints cannot be read that way. The values it is given are tested, its picture is judged by eye.
- The tests run in seconds, so they can run at each step of a cycle.
- A change is done when lint, formatting, types, tests and build pass, when the review by Claude finds nothing important, and when what shows has been looked at. These checks arrive one pull request at a time: `CLAUDE.md` lists those that exist today.
