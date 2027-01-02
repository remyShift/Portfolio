import type { Material } from 'three';

/**
 * Around each thread, short fibres stand up. They take the light further than the edge of a shape, and shine where the
 * cloth turns away from the eye, in its colour and lighter (Estevez and Kulla, 2017, and the cloth of Filament). A cloth
 * has nothing of the gloss that a smooth surface gives back.
 */
const CLOTH = /* glsl */ `
  const float AROUND = 0.3;
  const float FIBRES = 0.62;

  vec3 fuzzOf(const in vec3 cloth) {
    float light = dot(cloth, vec3(0.2126, 0.7152, 0.0722));
    return 0.55 * sqrt(mix(vec3(light), cloth, 0.6) + 0.002);
  }

  void RE_Direct_Cloth(
    const in IncidentLight light, const in vec3 place, const in vec3 normal, const in vec3 toEye,
    const in vec3 coatNormal, const in PhysicalMaterial material, inout ReflectedLight reflected
  ) {
    float toLight = dot(normal, light.direction);
    float lit = saturate((toLight + AROUND) / ((1.0 + AROUND) * (1.0 + AROUND)));
    reflected.directDiffuse += lit * light.color * BRDF_Lambert(material.diffuseColor);

    float seen = saturate(dot(normal, toEye));
    float halfway = saturate(dot(normal, normalize(light.direction + toEye)));
    float sharp = 1.0 / pow2(FIBRES);
    float shine = (2.0 + sharp) * pow(max(1.0 - halfway * halfway, 0.008), 0.5 * sharp) / PI2;
    float facing = saturate(toLight);
    shine *= saturate(0.25 / max(facing + seen - facing * seen, 0.05));
    reflected.directSpecular += facing * light.color * shine * fuzzOf(material.diffuseColor);
  }

  void RE_IndirectSpecular_Cloth(
    const in vec3 radiance, const in vec3 around, const in vec3 coatRadiance, const in vec3 place,
    const in vec3 normal, const in vec3 toEye, const in vec3 coatNormal, const in PhysicalMaterial material,
    inout ReflectedLight reflected
  ) {
    vec3 received = around * RECIPROCAL_PI;
    float away = 1.0 - saturate(dot(normal, toEye));
    reflected.indirectDiffuse += received * material.diffuseColor;
    reflected.indirectSpecular += received * fuzzOf(material.diffuseColor) * (0.04 + 0.5 * away * away * away);
  }

  #undef RE_Direct
  #define RE_Direct RE_Direct_Cloth
  #undef RE_IndirectSpecular
  #define RE_IndirectSpecular RE_IndirectSpecular_Cloth
`;
const LIGHTS = '#include <lights_physical_pars_fragment>';

/** Lights a stuff as a cloth and not as plastic. */
export function lightAsCloth(stuff: Material): Material {
  const onBeforeCompile: Material['onBeforeCompile'] = (shader) => {
    const fragmentShader = shader.fragmentShader.replace(LIGHTS, `${LIGHTS}\n${CLOTH}`);
    Object.assign(shader, { fragmentShader });
  };
  return Object.assign(stuff, { onBeforeCompile });
}
