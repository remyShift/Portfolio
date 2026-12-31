import type { RootState } from '@react-three/fiber';

type Root = Pick<RootState, 'scene' | 'camera' | 'setFrameloop'> & { gl: Pick<RootState['gl'], 'compileAsync'> };

/**
 * Prepares the shaders of a scene without holding the page, then lets it draw. A scene that draws before they are ready
 * freezes the page until they are. Returns what gives up on it.
 */
export function startDrawing({ gl, scene, camera, setFrameloop }: Root): () => void {
  let isDiscarded = false;
  const draw = () => {
    if (!isDiscarded) setFrameloop('demand');
  };
  // Why after a failure too: the first image then prepares the shaders itself, and a slow scene is better than none.
  gl.compileAsync(scene, camera).then(draw, draw);

  return () => {
    isDiscarded = true;
  };
}
