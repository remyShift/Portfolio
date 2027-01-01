// @vitest-environment node
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('./check-file-names.mjs', import.meta.url));
const EMPTY_FILE = 'e69de29bb2d1d6434b8b29ae775ad8c2e48c5391';
const ACCEPTED = 0;
const REFUSED = 1;

let repository: string;

beforeEach(() => {
  repository = mkdtempSync(join(tmpdir(), 'file-names-'));
  git('init', '-q');
  git('config', 'core.ignorecase', 'false');
});

afterEach(() => rmSync(repository, { recursive: true, force: true }));

function git(...args: string[]) {
  execFileSync('git', args, { cwd: repository });
}

/** Checks a repository that holds these files. */
function check(...files: string[]) {
  // Why in the index only: the disk of a Mac cannot hold two names that differ by their capitals.
  for (const file of files) git('update-index', '--add', '--cacheinfo', `100644,${EMPTY_FILE},${file}`);
  return spawnSync(process.execPath, [script], { cwd: repository, encoding: 'utf8' });
}

describe('the names of the files', () => {
  it('refuses two modules that an import cannot tell apart on a Mac', () => {
    const { status, stderr } = check('src/Volvic.tsx', 'src/volvic.ts');

    expect(status).toBe(REFUSED);
    expect(stderr).toContain('src/Volvic.tsx, src/volvic.ts');
  });

  it('accepts a module beside its test, its picture and its style', () => {
    expect(check('src/Tile.tsx', 'src/Tile.test.tsx', 'src/tile.webp', 'src/tile.css').status).toBe(ACCEPTED);
  });

  it('refuses a folder written in two ways, and names it once', () => {
    const { status, stderr } = check('src/Scene/rope.ts', 'src/scene/rope.ts', 'src/scene/tile.ts');

    expect(status).toBe(REFUSED);
    expect(stderr.match(/^src.*$/gm)).toEqual(['src/Scene, src/scene']);
  });
});
