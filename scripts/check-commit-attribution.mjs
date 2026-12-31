// Refuses a commit that Claude wrote or signed: `message <file>` for the one being written, `commits <revisions>` for
// those of a branch. The author counts as much as the message, because a squash on GitHub turns every other author of
// the branch into a co-author.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const CLAUDE = /^claude(\[bot\]| (code|fable|opus|sonnet|haiku)\b[^<]*)? *<|@anthropic\.com>/i;
const CO_AUTHOR = /^co-authored-by: */i;
const SIGNATURES = [/^claude-session:/i, /claude\.ai\/code\/session_/i, /generated with \[?claude/i];
// What `git commit -v` puts under the message, and takes away after this check.
const DIFF_UNDER_THE_MESSAGE = /^# -+ >8 -+$[^]*/m;
const COMMIT_FIELDS = ['%h %s', '%an <%ae>', '%cn <%ce>', '%B'];
const FIELD_SEPARATOR = '\0';
const FIRST_ARGUMENT = 2;

const CHECKS = { message: checkMessage, commits: checkCommits };

const [mode, ...args] = process.argv.slice(FIRST_ARGUMENT);
const attributions = CHECKS[mode](...args);

if (attributions.length > 0) {
  process.stderr.write(
    `Claude is never the author or a co-author of a commit (CLAUDE.md, "Git"):\n\n${attributions.join('\n')}\n\n` +
      'Commit under the name of Rémy (git config user.name and user.email), without a line about Claude.\n',
  );
  process.exitCode = 1;
}

function checkMessage(file) {
  return findAttributions({
    author: git('var', 'GIT_AUTHOR_IDENT'),
    committer: git('var', 'GIT_COMMITTER_IDENT'),
    message: readFileSync(file, 'utf8').replace(DIFF_UNDER_THE_MESSAGE, ''),
  });
}

function checkCommits(...revisions) {
  return readCommits(revisions).flatMap(({ title, ...commit }) =>
    findAttributions(commit).map((attribution) => `${title}\n    ${attribution}`),
  );
}

function readCommits(revisions) {
  const fields = git('log', '-z', `--format=${COMMIT_FIELDS.join('%x00')}`, ...revisions).split(FIELD_SEPARATOR);
  const commits = [];
  while (fields.length >= COMMIT_FIELDS.length) {
    const [title, author, committer, message] = fields.splice(0, COMMIT_FIELDS.length);
    commits.push({ title, author, committer, message });
  }
  return commits;
}

function findAttributions({ author, committer, message }) {
  const people = Object.entries({ author, committer })
    .filter(([, person]) => CLAUDE.test(person))
    .map(([role, person]) => `${role}: ${person.trim()}`);
  return [...people, ...message.split('\n').filter(isSignature)];
}

function isSignature(line) {
  if (CO_AUTHOR.test(line)) return CLAUDE.test(line.replace(CO_AUTHOR, ''));
  return SIGNATURES.some((signature) => signature.test(line));
}

function git(...gitArgs) {
  return execFileSync('git', gitArgs, { encoding: 'utf8' });
}
