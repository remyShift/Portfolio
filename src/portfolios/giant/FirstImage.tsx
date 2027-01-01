import { modelAddress } from '@/lib/modelAddress';
import { GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT } from './model';
import { HELD_UPRIGHT, UPRIGHT_PICTURE, WIDE_PICTURE } from './Poster';

/**
 * Asks for all that the first image of the giant needs as the page comes: the scene would only ask for it once its own
 * code is there. Not for a page that comes under the wheel, which has to be there first.
 */
export default function FirstImage() {
  return (
    <>
      <link rel="preload" as="image" href={UPRIGHT_PICTURE} media={HELD_UPRIGHT} fetchPriority="high" />
      <link rel="preload" as="image" href={WIDE_PICTURE} media={`not all and ${HELD_UPRIGHT}`} fetchPriority="high" />
      {[GIANT_AT_THE_COLLAR, VISITORS_OF_THE_GIANT].map((model) => (
        <link
          key={model}
          rel="preload"
          as="fetch"
          href={modelAddress(model)}
          crossOrigin="anonymous"
          media="(scripting: enabled)"
        />
      ))}
    </>
  );
}
