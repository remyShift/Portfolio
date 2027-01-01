// Refuses two names of a folder that differ only by their capitals. The disk of a Mac does not tell them apart, where
// Linux does: the build fails on a Mac only, and neither the CI nor Vercel sees it.
import { execFileSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path/posix';

const MODULE = /\.(?:[cm]?[jt]sx?|json)$/;

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0').filter(Boolean);
const confusions = findConfusions(files);

if (confusions.length > 0) {
  process.stderr.write(
    `A Mac cannot tell these names apart, they differ only by their capitals:\n\n${confusions.join('\n')}\n\n` +
      'Give one of them another name.\n',
  );
  process.exitCode = 1;
}

/** Folder by folder: what is inside two folders that are confused is not said again. */
function findConfusions(paths) {
  const names = [...new Set(paths.flatMap(withItsFolders))];
  const alike = Map.groupBy(names, (name) => join(dirname(name), importedAs(basename(name)).toLowerCase()));
  return [...alike.values()]
    .filter((group) => new Set(group.map(importedAs)).size > 1)
    .map((group) => group.join(', '));
}

function withItsFolders(path) {
  const folder = dirname(path);
  return folder === '.' ? [path] : [...withItsFolders(folder), path];
}

/** An import leaves the extension out: on a Mac, `./volvic` finds `Volvic.tsx` before `volvic.ts`. */
function importedAs(name) {
  return name.replace(MODULE, '');
}
