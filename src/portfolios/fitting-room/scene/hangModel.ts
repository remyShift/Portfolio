import { type Group, type Material, Mesh, type Object3D } from 'three';

/** Hangs a part of a model on the body of the avatar: one mesh for each stuff it is made of. */
export type Hang = (part: string, stuffOf: (stuff: Material) => Material, meshOf?: MeshOf) => Mesh[];
type MeshOf = (held: Mesh, stuff: Material) => Mesh;

const asItIs: MeshOf = ({ geometry }, stuff) => new Mesh(geometry, stuff);

/** The models are already in the pose of the avatar: no joint bends here. */
export function hangFrom(model: Object3D, body: Group): Hang {
  return (part, stuffOf, meshOf = asItIs) =>
    meshesIn(model.getObjectByName(part)).map((held) => {
      const mesh = meshOf(held, stuffOf([held.material].flat()[0] as Material));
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
