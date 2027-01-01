import { type Group, type Material, Mesh, type Object3D } from 'three';

/** Hangs a part of a model on the body of the avatar: one mesh for each stuff it is made of. */
export type Hang = (part: string, stuffOf: (stuff: Material) => Material) => Mesh[];

/** The models are already in the pose of the avatar: no joint bends here, and a phone has nothing to compute. */
export function hangFrom(model: Object3D, body: Group): Hang {
  return (part, stuffOf) =>
    meshesIn(model.getObjectByName(part)).map((held) => {
      const mesh = new Mesh(held.geometry, stuffOf([held.material].flat()[0] as Material));
      mesh.name = held.name;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      body.add(mesh);
      return mesh;
    });
}

function meshesIn(part: Object3D | undefined): Mesh[] {
  const meshes: Mesh[] = [];
  part?.traverse((node) => {
    if (node instanceof Mesh) meshes.push(node);
  });
  return meshes;
}
