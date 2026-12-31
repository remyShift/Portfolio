# TDD on this site

The method is in [SKILL.md](SKILL.md). This page says where it applies here and how.

## Where it applies

TDD is mandatory **everywhere**, scenes included: every feature, refactor and bug fix (ADR 0004). Start with the domain, everything the site decides whatever it looks like, then the scene that draws it.

### Building a piece of scene

1. Move every decision to the domain first, and build it there.
2. Write one test on the objects of the scene for a given state: what is there, where it stands, what a press calls, where a thing is after a given time. `@react-three/test-renderer` renders a scene without a browser; add it with the first scene test.
3. Write the least code that passes, refactor, then take the next behavior.
4. Once green, look at it on a phone and on a wide screen. This last step is never skipped: a test does not say whether it is beautiful or smooth.

A scene that has no test yet gets one for what you change, before you change it.

### Fixing a bug

The test that reproduces it stays in the suite. For instance, PR #108 fixed the music, which played in a tab the visitor had already left. Its regression test is in `src/lib/music/music.test.ts`: `it('waits for a visitor who left while the language was changing')`.

## What to test (descending priority)

1. **The domain**, in plain TypeScript: which portfolio a visitor gets, when the wheel turns, the content in both languages, what each button does on each screen, which floor comes next.
2. **Custom hooks** with side-effects (`useKeys`): via `@testing-library/react` + `renderHook`.
3. **Controls and text versions** (`DoorWords`, `TextVersion`): what can be read and pressed without the scene, via `@testing-library/user-event`.
4. **Scenes**: the objects they hold for a state, their place, what answers a press, where an animation is after a given time.

## What NOT to test

- The pixels of a scene, and the picture a shader paints: judged by eye. If a scene decides something, move the decision to the domain and test it there.
- Whole journeys in a browser: no end-to-end suite on this project.
- The exact style of a component (its classes, its colours). Test what it shows and what a press does.
- TypeScript types — the compiler does that.
- The internal implementation of a hook — test the contract (input/output), not internal state.

## Mocks — use sparingly

Rule: mock only what is **slow** or **non-deterministic**, never just to "go faster".

- **OK**: mock the clock via `vi.useFakeTimers()` to hold a button long enough for it to repeat.
- **OK**: make the browser refuse its storage, as the tests of `src/lib/volumeSetting.ts` do.
- **NO**: mock a pure project function just to avoid importing it. Test the real thing.
- **NO**: mock the facts or the words of a portfolio. Test the ones the visitor reads.

## Test structure

```ts
describe('holding the buttons', () => {
  it('holds one button per finger, the last one pressed at the end', () => {
    // Arrange
    const buttons = createButtons();

    // Act
    buttons.hold('thumb', 'right');
    buttons.hold('finger', 'a');

    // Assert
    expect(buttons.held.get()).toEqual(['right', 'a']);
  });
});
```

- `describe` names the unit under test (function, component, hook).
- `it` describes **the expected behavior**, not the implementation. "lets a thumb slide from one button to another" > "replaces the entry of the map".
- Arrange / Act / Assert — separate visually.
- One `it` = one behavior. No `it` that tests 5 things.

## Coverage

No target in percent: it rewards tests that assert nothing. Look at these instead:

- Every string exists in both languages, and the copy of a portfolio fits where it is shown
- What comes from outside (a cookie, a link, the storage) has tests for the right value, a wrong one and none
- Every custom hook has a test for its public contract

## Commands

Tests live next to the file they test, in `xxx.test.ts`. `pnpm test:watch` during a cycle, `pnpm test` for the whole suite.
