import { PerspectiveCamera, Scene } from 'three';
import { describe, expect, it } from 'vitest';
import { startDrawing } from './startDrawing';

describe('the first image of a scene', () => {
  it('waits for the shaders, which would freeze the page if it asked for them itself', async () => {
    const { root, frameloop, shaders } = sceneInABrowser();

    startDrawing(root);
    await settle();
    expect(frameloop()).toBe('never');

    shaders.resolve();
    await settle();
    expect(frameloop()).toBe('demand');
  });

  it('comes even if the shaders could not be prepared', async () => {
    const { root, frameloop, shaders } = sceneInABrowser();

    startDrawing(root);
    shaders.reject(new Error('lost'));
    await settle();

    expect(frameloop()).toBe('demand');
  });

  it('never comes for a scene that went away in the meantime', async () => {
    const { root, frameloop, shaders } = sceneInABrowser();

    const stop = startDrawing(root);
    stop();
    shaders.resolve();
    await settle();

    expect(frameloop()).toBe('never');
  });
});

/** Why a stand-in for the renderer: jsdom has no WebGL. */
function sceneInABrowser() {
  let frameloop = 'never';
  const shaders = Promise.withResolvers<void>();
  const scene = new Scene();
  const root = {
    gl: { compileAsync: () => shaders.promise.then(() => scene) },
    scene,
    camera: new PerspectiveCamera(),
    setFrameloop: (next = 'always') => {
      frameloop = next;
    },
  };
  return { root, shaders, frameloop: () => frameloop };
}

function settle() {
  return new Promise((resolve) => setTimeout(resolve));
}
