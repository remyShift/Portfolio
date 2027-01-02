/** What the shader of a skin needs to know where each of its dots is on the body, which never bends. */
export const PLACE_OF_DOT = /* glsl */ `varying vec3 vOnBody;`;

/**
 * Nobody has one colour all over. Blood shows through by patches, spots come with the years, and the grain breaks what
 * shines. It is drawn from the place on the body and not from a picture, so that it goes on from the neck to the hands
 * without a seam.
 */
export const IMPERFECTIONS = /* glsl */ `
  float chanceAt(vec3 cell) {
    vec3 mixed = fract(cell * 0.1031);
    mixed += dot(mixed, mixed.zyx + 31.32);
    return fract((mixed.x + mixed.y) * mixed.z);
  }

  float cloudAt(vec3 place) {
    vec3 cell = floor(place);
    vec3 within = fract(place);
    within = within * within * (3.0 - 2.0 * within);
    vec2 step = vec2(0.0, 1.0);
    vec4 near = vec4(
      chanceAt(cell), chanceAt(cell + step.yxx), chanceAt(cell + step.xyx), chanceAt(cell + step.yyx)
    );
    vec4 far = vec4(
      chanceAt(cell + step.xxy), chanceAt(cell + step.yxy), chanceAt(cell + step.xyy), chanceAt(cell + 1.0)
    );
    vec4 flat4 = mix(near, far, within.z);
    vec2 line = mix(flat4.xz, flat4.yw, within.x);
    return mix(line.x, line.y, within.y);
  }

  /** From 0 to 1: how much of a spot there is. Few of the cells have one. */
  float spotAt(vec3 place, float rare, float size) {
    vec3 cell = floor(place);
    float chance = chanceAt(cell + 7.0);
    vec3 middle = 0.3 + 0.4 * vec3(chanceAt(cell + 11.0), chanceAt(cell + 23.0), chanceAt(cell + 37.0));
    float reach = size * (0.5 + chanceAt(cell + 53.0));
    return step(rare, chance) * (1.0 - smoothstep(0.45 * reach, reach, distance(fract(place), middle)));
  }

  vec3 toneOfSkin(vec3 place) {
    float blood = 0.65 * cloudAt(place * 5.0) + 0.35 * cloudAt(place * 13.0);
    float grain = cloudAt(place * 38.0);
    vec3 tone = mix(vec3(1.02, 1.05, 1.08), vec3(0.97, 0.86, 0.83), smoothstep(0.28, 0.72, blood));
    tone *= 0.94 + 0.12 * grain;
    tone *= 1.0 - 0.14 * smoothstep(0.6, 0.9, cloudAt(place * 105.0));
    tone *= mix(vec3(1.0), vec3(0.72, 0.56, 0.47), 0.3 * spotAt(place * 24.0, 0.66, 0.15));
    return tone * mix(vec3(1.0), vec3(0.42, 0.29, 0.24), 0.8 * spotAt(place * 7.0 + 3.0, 0.84, 0.075));
  }

  float roughnessOfSkin(vec3 place) {
    return 0.62 + 0.22 * cloudAt(place * 30.0) + 0.1 * cloudAt(place * 90.0);
  }

  float grainOfSkin(vec3 place) {
    return 0.0014 * cloudAt(place * 26.0) + 0.0012 * cloudAt(place * 62.0) + 0.0007 * cloudAt(place * 105.0);
  }
`;
