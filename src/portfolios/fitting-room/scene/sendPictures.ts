import { Mesh, type Object3D, Texture, type WebGLRenderer } from 'three';

/** Gives the pictures of a model to the graphics card. Why before it shows: at the first image, they would stop the scroll. */
export function sendPictures(model: Object3D, gl: WebGLRenderer) {
  model.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    [node.material]
      .flat()
      .flatMap((material) => Object.values(material))
      .filter((property) => property instanceof Texture)
      .forEach((picture) => gl.initTexture(picture));
  });
}
