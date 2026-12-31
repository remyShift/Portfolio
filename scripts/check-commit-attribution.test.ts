// @vitest-environment node
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('./check-commit-attribution.mjs', import.meta.url));
const OWNER = { name: 'Rémy', email: 'remy@example.com' };
const CLAUDE = { name: 'Claude', email: 'noreply@anthropic.com' };
const SESSION = 'https://claude.ai/code/session_01ABC';
const ACCEPTED = 0;
const REFUSED = 1;

let repository: string;

beforeEach(() => {
  repository = mkdtempSync(join(tmpdir(), 'commit-attribution-'));
  git(['init', '-q', '-b', 'main']);
});

afterEach(() => rmSync(repository, { recursive: true, force: true }));

function asPeople({ author = OWNER, committer = OWNER } = {}) {
  return {
    ...process.env,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_AUTHOR_NAME: author.name,
    GIT_AUTHOR_EMAIL: author.email,
    GIT_COMMITTER_NAME: committer.name,
    GIT_COMMITTER_EMAIL: committer.email,
  };
}

function git(args: string[], people = {}) {
  execFileSync('git', args, { cwd: repository, env: asPeople(people) });
}

function commit(message: string, people = {}) {
  git(['commit', '-q', '--allow-empty', '-m', message], people);
}

function check(args: string[], people = {}) {
  return spawnSync(process.execPath, [script, ...args], { cwd: repository, env: asPeople(people), encoding: 'utf8' });
}

function checkMessage(message: string, people = {}) {
  const file = join(repository, 'COMMIT_EDITMSG');
  writeFileSync(file, message);
  return check(['message', file], people);
}

describe('the message of a commit being written', () => {
  it.each([
    ['Claude as a co-author', 'Co-Authored-By: Claude <noreply@anthropic.com>'],
    ['a model as a co-author', 'Co-authored-by: Claude Opus 5.5 <someone@example.com>'],
    ['the GitHub App as a co-author', 'Co-authored-by: claude[bot] <1+claude[bot]@users.noreply.github.com>'],
    ['a co-author known by its email', 'co-authored-by: AI <bot@anthropic.com>'],
    ['the trailer of a session', `Claude-Session: ${SESSION}`],
    ['the link of a session', `See ${SESSION}`],
    ['a generated line', '🤖 Generated with [Claude Code](https://claude.com/claude-code)'],
  ])('is refused with %s', (_, line) => {
    const { status, stderr } = checkMessage(`fix: a bug\n\n${line}\n`);

    expect(status).toBe(REFUSED);
    expect(stderr).toContain(line);
  });

  it.each([
    ['no body', ''],
    ['a person called Claude as a co-author', 'Co-authored-by: Claude Dupont <claude@example.com>'],
    ['the name of a file', 'CLAUDE.md says how to write a commit.'],
    ['the name of a label', 'The claude-review label asks for a new pass.'],
  ])('is accepted with %s', (_, line) => {
    expect(checkMessage(`fix: a bug\n\n${line}\n`).status).toBe(ACCEPTED);
  });

  it.each(['author', 'committer'])('is refused when Claude is the %s', (role) => {
    const { status, stderr } = checkMessage('fix: a bug\n', { [role]: CLAUDE });

    expect(status).toBe(REFUSED);
    expect(stderr).toContain(`${role}: Claude <noreply@anthropic.com>`);
  });

  it('is read without the diff that `git commit -v` puts under it', () => {
    const scissors = '# ------------------------ >8 ------------------------';

    expect(checkMessage(`fix: a bug\n${scissors}\n+See ${SESSION}\n`).status).toBe(ACCEPTED);
  });
});

describe('the commits of a branch', () => {
  beforeEach(() => {
    commit(`fix: an old bug\n\nSee ${SESSION}`);
    git(['checkout', '-q', '-b', 'fix/bug']);
  });

  function checkBranch() {
    return check(['commits', 'HEAD', '--not', 'main']);
  }

  it('are refused by name when one is signed', () => {
    commit(`fix: a bug\n\nSee ${SESSION}`);
    commit('test: cover it');

    const { status, stderr } = checkBranch();

    expect(status).toBe(REFUSED);
    expect(stderr).toContain('fix: a bug');
    expect(stderr).not.toContain('test: cover it');
  });

  it.each(['author', 'committer'])('are refused when Claude is the %s of one', (role) => {
    commit('fix: a bug', { [role]: CLAUDE });

    expect(checkBranch().status).toBe(REFUSED);
  });

  it('are accepted when only the base has a signed commit', () => {
    commit('fix: a bug');

    expect(checkBranch().status).toBe(ACCEPTED);
  });

  it('are refused when git cannot list them', () => {
    expect(check(['commits', 'nowhere']).status).not.toBe(ACCEPTED);
  });
});

describe('the commit-msg hook', () => {
  const project = fileURLToPath(new URL('..', import.meta.url));

  function runHook(message: string) {
    const file = join(repository, 'COMMIT_EDITMSG');
    writeFileSync(file, message);
    const env = { ...asPeople(), HOME: repository };
    return spawnSync('sh', ['-e', '.husky/commit-msg', file], { cwd: project, env, encoding: 'utf8' });
  }

  it('refuses a signed message', () => {
    expect(runHook(`fix: a bug\n\nSee ${SESSION}\n`).stderr).toContain(SESSION);
  });

  it.each([
    ['without a type', 'Fix a bug'],
    ['over 70 characters', `fix: ${'a'.repeat(70)}`],
  ])('refuses a title %s', (_, title) => {
    expect(runHook(`${title}\n`).status).not.toBe(ACCEPTED);
  });

  it('accepts a title that follows the convention', () => {
    expect(runHook('fix: a bug\n').status).toBe(ACCEPTED);
  });

  it('leaves the length of the lines of the body free', () => {
    expect(runHook(`fix: a bug\n\n${'a long line '.repeat(12)}\n`).status).toBe(ACCEPTED);
  });
});
