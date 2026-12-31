# The career is written once and a portfolio changes only its own words

An experience is one entry of `src/content/experiences.json`: its months, then its title, its text and, when there is more to tell, its story, in French and in English. Every portfolio that tells the career reads that entry, so adding one adds it everywhere. A portfolio that says it differently has its own words in `variants`, under its name, and takes the shared ones for whatever it leaves out. Rémy chose it on 31 December 2026, to add an experience or change its words by himself, without paying for a session of Claude.

He edits the file through a form, Pages CMS, described in `.pages.yml`, which commits to a branch of the repository. The form, then the CI, refuse a missing language, a month that is not one, or a text too long for where it is shown. A pull request that changes only this file merges without a review by Claude.

This changes ADR 0003 for the career only. The words of the projects still belong to each portfolio.

A step that nobody has drawn still has its place. On the mountain it stands beside an office, and the trail gets longer. In the building it is one more floor: a desk by a window behind the door, and the character in the clothes of the floor below.

## Considered Options

- **Payload:** rejected. An experience comes once or twice a year. It would bring a database, accounts, secrets and security updates to a site that has none, and texts published without the CI.
- **The words of each portfolio, as before:** rejected. One experience was written in eight files, and the pile and the shop said the same thing in seven steps out of eight.
- **One text and no variants:** rejected, for the reason of ADR 0003: the voice is part of what makes the portfolios different.
- **One file for each experience:** rejected. The code would have to import each new file by its name, so adding one would take a developer.

## Consequences

- The order comes from the months, not from the file.
- The form writes the whole file again and erases what it has no field for. A test compares the two, so a new portfolio or a new key starts with its field in `.pages.yml`.
- Pages CMS, a service of someone else, can write in the repository. `main` is protected, so whatever it writes goes through a pull request and the CI.
- Kasten and KicksFolio are in the file for their months, but the pile and the shop leave them out of the career: they have their box and their fridge (ADR 0011, ADR 0013).
- Both tries at School 42 are two steps, behind one door of the building: the words of that door are those of the first one.
- The title is what the plate of a door says, in smaller letters when it is long. A short name for the building goes in its variant.
- The gauge of the pile is graduated up to the January after the last step, so it grows with the career.
- An identifier is a plain text for TypeScript: what a scene draws for a step must have something to draw for one it does not know.
- No test counts the steps or expects a given one to be the last.
- The file is in the JavaScript of every portfolio, a few kilobytes counted by `pnpm weight`.
