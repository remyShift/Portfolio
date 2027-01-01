import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { GIANT_AT_THE_COLLAR, REST_OF_THE_GIANT } from './model';

// Why: a browser keeps these files for good. With a former version, a visitor who came before would keep the former giant.
it.each([GIANT_AT_THE_COLLAR, REST_OF_THE_GIANT])('asks for %s with the version of what it holds', (address) => {
  const [file, version] = address.split('?v=');

  const content = createHash('sha256').update(readFileSync(`public${file}`));
  expect(version).toBe(content.digest('hex').slice(0, 8));
});
