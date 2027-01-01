import type { Object3D, WebGLRenderer } from 'three';
import { texturesOf } from '@/scene/texturesOf';

/** Gives the pictures of a model to the graphics card. Why before it shows: at the first image, they would stop the scroll. */
export function sendPictures(model: Object3D, gl: WebGLRenderer) {
  texturesOf(model).forEach((picture) => gl.initTexture(picture));
}
