// As `scene/framing.ts` says it, which a test checks: the page does not load it before the scene.
export const HELD_UPRIGHT = '(max-aspect-ratio: 6/5)';
export const UPRIGHT_PICTURE = '/assets/img/giant/upright.webp';
export const WIDE_PICTURE = '/assets/img/giant/wide.webp';

/**
 * A picture of him, shut, until the scene comes over it. Both are as high as the screen and looked at from the same
 * place, so that he does not move when it does. `models/giant/README.md` says how to take it again.
 */
export default function Poster() {
  return (
    <picture>
      <source media={HELD_UPRIGHT} srcSet={UPRIGHT_PICTURE} />
      <img
        src={WIDE_PICTURE}
        alt=""
        // Why: the wheel can be over it, and comes first. Without the wheel, `FirstImage` has already asked for it.
        fetchPriority="low"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
    </picture>
  );
}
