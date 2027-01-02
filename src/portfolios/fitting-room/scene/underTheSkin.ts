import type { Material } from 'three';
import { IMPERFECTIONS, PLACE_OF_DOT } from './imperfections';

/** How far past the edge of the light each colour goes: red the furthest. */
const UNDER_THE_SKIN = /* glsl */ `
  const float SHINE = 0.6;
  const vec3 REACH = vec3(0.42, 0.14, 0.08);

  void RE_Direct_Skin(
    const in IncidentLight light, const in vec3 place, const in vec3 normal, const in vec3 toEye,
    const in vec3 coatNormal, const in PhysicalMaterial material, inout ReflectedLight reflected
  ) {
    vec3 before = reflected.directSpecular;
    RE_Direct_Physical(light, place, normal, toEye, coatNormal, material, reflected);
    reflected.directSpecular = mix(before, reflected.directSpecular, SHINE);
    float facing = dot(normalize(vNormal), light.direction);
    vec3 spread = clamp((facing + REACH) / (1.0 + REACH), 0.0, 1.0);
    vec3 added = max(spread * spread - clamp(facing, 0.0, 1.0), 0.0);
    reflected.directDiffuse += added * light.color * BRDF_Lambert(material.diffuseColor);
  }

  #undef RE_Direct
  #define RE_Direct RE_Direct_Skin
`;
/** What is added after a piece of the shader of three.js. */
const AFTER_IN_DOTS = {
  '#include <common>': `${PLACE_OF_DOT}\n${IMPERFECTIONS}`,
  '#include <map_fragment>': 'diffuseColor.rgb *= toneOfSkin(vOnBody);',
  '#include <roughnessmap_fragment>': 'roughnessFactor = roughnessOfSkin(vOnBody);',
  '#include <normal_fragment_maps>': /* glsl */ `
    vec3 across = dFdx(vViewPosition);
    vec3 down = dFdy(vViewPosition);
    float grain = grainOfSkin(vOnBody);
    vec3 over = cross(down, normal);
    vec3 under = cross(normal, across);
    float area = dot(across, over);
    normal = normalize(abs(area) * normal - sign(area) * (dFdx(grain) * over + dFdy(grain) * under));
  `,
  '#include <lights_physical_pars_fragment>': UNDER_THE_SKIN,
  '#include <lights_fragment_end>': 'reflectedLight.indirectSpecular *= SHINE;',
};
const AFTER_IN_POINTS = {
  '#include <common>': PLACE_OF_DOT,
  '#include <begin_vertex>': 'vOnBody = position;',
};

/**
 * The light goes a little way under the skin, and comes out red beside what it lights: without it, skin is clay.
 * It follows the body and not its creases, which stay sharp.
 */
export function letLightIn(stuff: Material): Material {
  const onBeforeCompile: Material['onBeforeCompile'] = (shader) => {
    Object.assign(shader, {
      vertexShader: withAdded(shader.vertexShader, AFTER_IN_POINTS),
      fragmentShader: withAdded(shader.fragmentShader, AFTER_IN_DOTS),
    });
  };
  return Object.assign(stuff, { onBeforeCompile });
}

const withAdded = (shader: string, after: Record<string, string>) =>
  Object.entries(after).reduce((all, [piece, added]) => all.replace(piece, `${piece}\n${added}`), shader);
