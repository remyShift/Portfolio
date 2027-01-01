import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

/** Reads a model, compressed or not (ADR 0021). */
export const createModelLoader = () => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
