# The career is written once and a portfolio changes only its own words

An experience is one entry of `src/content/experiences.json`: its months, then its title, its text and, when there is more to tell, its story, in French and in English. Every portfolio that tells the career reads that entry, so adding one adds it everywhere. A portfolio that says it differently has its own words in `variants`, under its name, and takes the shared ones for whatever it leaves out. Rémy chose it on 31 December 2026, to add an experience or change its words by himself, without paying for a session of Claude.

He edits the file through a form, Pages CMS, which commits to a branch of the repository. The CI then refuses a missing language, a month that is not one, or a text too long for where it is shown.

This changes ADR 0003 for the career only. The words of the projects still belong to each portfolio.

The portfolios move to the file one after the other. The pile, the shop and the mountain read their words there. A step that nobody has drawn stands on the mountain beside an office, and the trail gets longer. The building only takes its dates from the file until it has a room for such a step.

## Considered Options

- **Payload:** rejected. An experience comes once or twice a year. It would bring a database, accounts, secrets and security updates to a site that has none, and texts published without the CI.
- **The words of each portfolio, as before:** rejected. One experience was written in eight files, and the pile and the shop said the same thing in seven steps out of eight.
- **One text and no variants:** rejected, for the reason of ADR 0003: the voice is part of what makes the portfolios different.
- **One file for each experience:** rejected. The code would have to import each new file by its name, so adding one would take a developer.

## Consequences

- The order comes from the months, not from the file.
- Kasten and KicksFolio are in the file for their months, but the pile and the shop leave them out of the career: they have their box and their fridge (ADR 0011, ADR 0013).
- The gauge of the pile is graduated up to the January after the last step, so it grows with the career.
- An identifier is a plain text for TypeScript: what a scene draws for a step must have something to draw for one it does not know.
- No test counts the steps or expects a given one to be the last.
- The file is in the JavaScript of every portfolio, a few kilobytes counted by `pnpm weight`.
