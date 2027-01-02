import type { Material } from 'three';

/** How far past the edge of the light each colour goes: red the furthest. */
const UNDER_THE_SKIN = /* glsl */ `
  const vec3 REACH = vec3(0.42, 0.14, 0.08);

  void RE_Direct_Skin(
    const in IncidentLight light, const in vec3 place, const in vec3 normal, const in vec3 toEye,
    const in vec3 coatNormal, const in PhysicalMaterial material, inout ReflectedLight reflected
  ) {
    RE_Direct_Physical(light, place, normal, toEye, coatNormal, material, reflected);
    float facing = dot(normalize(vNormal), light.direction);
    vec3 spread = clamp((facing + REACH) / (1.0 + REACH), 0.0, 1.0);
    vec3 added = max(spread * spread - clamp(facing, 0.0, 1.0), 0.0);
    reflected.directDiffuse += added * light.color * BRDF_Lambert(material.diffuseColor);
  }

  #undef RE_Direct
  #define RE_Direct RE_Direct_Skin
`;
const LIGHTS = '#include <lights_physical_pars_fragment>';

/**
 * The light goes a little way under the skin, and comes out red beside what it lights: without it, skin is clay.
 * It follows the body and not its creases, which stay sharp.
 */
export function letLightIn(stuff: Material): Material {
  const onBeforeCompile: Material['onBeforeCompile'] = (shader) => {
    const fragmentShader = shader.fragmentShader.replace(LIGHTS, `${LIGHTS}\n${UNDER_THE_SKIN}`);
    Object.assign(shader, { fragmentShader });
  };
  return Object.assign(stuff, { onBeforeCompile });
}
