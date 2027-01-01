// As `scene/framing.ts` says it, which a test checks: the page does not load it before the scene.
const PHONE_HELD_UPRIGHT = '(max-aspect-ratio: 6/5)';

/**
 * A picture of him, shut, until the scene comes over it. Both are as high as the screen and looked at from the same
 * place, so that he does not move when it does. `models/giant/README.md` says how to take it again.
 */
export default function Poster() {
  return (
    <picture>
      <source media={PHONE_HELD_UPRIGHT} srcSet="/assets/img/giant/upright.webp" />
      <img
        src="/assets/img/giant/wide.webp"
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-10 size-full object-cover"
      />
    </picture>
  );
}
