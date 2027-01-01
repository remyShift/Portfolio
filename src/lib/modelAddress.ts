// `next.config.mjs` writes them in the code when it builds the site, from the files themselves.
const VERSIONS = JSON.parse(process.env.MODEL_VERSIONS ?? '{}') as Record<string, string>;

/**
 * The address to load a model from, with its version: the browser keeps it for good, and asks again only once its file has
 * changed (ADR 0020).
 */
export function modelAddress(model: string): string {
  const version = VERSIONS[model];
  return version ? `${model}?v=${version}` : model;
}
