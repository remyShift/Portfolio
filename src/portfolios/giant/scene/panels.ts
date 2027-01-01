import { type IUniform, type Material, type Mesh, MeshDepthMaterial, RGBADepthPacking } from 'three';

type Shader = Parameters<Material['onBeforeCompile']>[0];

/** What moves the two sides of the jacket. */
export interface Zip {
  /** How high its pull is. */
  height: IUniform<number>;
}

/** How far each side folds back at the collar, along the chest. */
const OPEN_WIDTH = 1.36;

/**
 * A panel is flat in the model: how far a point is from the zip along the chest, how high it is, and how far off the
 * chest. This lays it on the chest, then rolls it back around the edge of the opening. `models/giant/body.py` holds the
 * same chest.
 */
const LAID_ON_THE_CHEST = `
uniform float uZip, uSide;

vec3 chestAt(float s, float y) {
  float neck = smoothstep(0.92, 1.74, y), hem = 1.0 - smoothstep(-2.2, -1.8, y), turn = s / 1.5;
  float wide = mix(1.6, 0.7, neck) - 0.1 * hem - 0.17 * (1.0 - smoothstep(-1.7, 0.7, y));
  float deep = mix(0.98, 0.64, neck) - 0.1 * hem;
  return vec3(uSide * wide * sin(turn), y, deep * cos(turn));
}

void lay(vec3 flat_, vec3 flatNormal, out vec3 laid, out vec3 laidNormal) {
  float over = clamp((flat_.y - uZip) / 4.2, 0.0, 1.0), edge = ${OPEN_WIDTH} * pow(over, 0.58), radius = 0.2;
  float past = edge - flat_.x, roll = 0.0, s = flat_.x, lift = 0.0;
  if (past > 0.0 && edge > 0.0005) {
    roll = min(past, 3.14159 * radius) / radius;
    s = edge - radius * sin(roll) + max(0.0, past - 3.14159 * radius);
    lift = radius * (1.0 - cos(roll));
  }
  vec3 aside = normalize(chestAt(s + 0.01, flat_.y) - chestAt(s - 0.01, flat_.y));
  vec3 up = normalize(chestAt(s, flat_.y + 0.01) - chestAt(s, flat_.y - 0.01));
  vec3 out_ = normalize(cross(aside, up)) * uSide;
  vec3 rolledAside = aside * cos(roll) - out_ * sin(roll), rolledOut = aside * sin(roll) + out_ * cos(roll);
  laid = chestAt(s, flat_.y) + out_ * lift + rolledOut * flat_.z;
  laidNormal = normalize(rolledAside * flatNormal.x + up * flatNormal.y + rolledOut * flatNormal.z);
}
`;

/** Makes a panel lie on the chest and open with the zip, its shadow too. `side` is 1 on the right of the visitor. */
export function layPanel(panel: Mesh, side: 1 | -1, zip: Zip) {
  const laid = <Laid extends Material>(material: Laid, normal: string) =>
    Object.assign(material, {
      onBeforeCompile: (shader: Shader) => {
        Object.assign(shader.uniforms, { uZip: zip.height, uSide: { value: side } });
        Object.assign(shader, { vertexShader: layVertices(shader.vertexShader, normal) });
      },
      customProgramCacheKey: () => `panel-${normal}`,
    });
  Object.assign(panel, {
    // Why: the panels of the left are turned inside out in the model, for their faces to look at the visitor once laid.
    material: laid((panel.material as Material).clone(), 'normal * uSide'),
    customDepthMaterial: laid(new MeshDepthMaterial({ depthPacking: RGBADepthPacking }), 'vec3(0.0, 0.0, 1.0)'),
    // Why: three.js would look for it where its flat points are.
    frustumCulled: false,
  });
}

function layVertices(shader: string, normal: string): string {
  return (
    shader
      .replace('void main() {', `${LAID_ON_THE_CHEST}\nvoid main() {`)
      .replace('#include <beginnormal_vertex>', '')
      .replace('#include <begin_vertex>', 'vec3 transformed = laid;')
      // Before anything reads the normal or the place.
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>\nvec3 laid, objectNormal;\nlay(position, ${normal}, laid, objectNormal);`,
      )
  );
}
