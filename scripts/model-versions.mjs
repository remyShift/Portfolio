import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const VERSION_LENGTH = 8;

/**
 * The version of each model, by its address: it only changes with the file. `folder` is the one that the site serves.
 * @param {string} folder
 * @returns {Record<string, string>}
 */
export function modelVersionsIn(folder) {
  const files = readdirSync(join(folder, 'models'), { recursive: true, encoding: 'utf8' });
  const models = files.filter((file) => file.endsWith('.glb'));
  return Object.fromEntries(models.map((model) => [`/models/${model}`, versionOf(join(folder, 'models', model))]));
}

/** @param {string} file */
function versionOf(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, VERSION_LENGTH);
}
