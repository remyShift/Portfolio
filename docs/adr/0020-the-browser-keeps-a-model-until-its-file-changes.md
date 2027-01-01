# The browser keeps a model until its file changes

A 3D model weighs from 150 KB to 4 MB, and the browser asked the server about each one at every visit. It now keeps them for a year without asking. The address of a model ends with a version made from what its file holds, `/models/wheel.glb?v=1282aa97`, so a new file has a new address, and everyone gets it at their next visit.

Nobody writes a version. `scripts/model-versions.mjs` reads the files when the site is built, `next.config.mjs` puts the result in the code, and `modelAddress` adds it to an address. `useModel` does it by itself. Only Vercel sends the header that keeps a model, from `vercel.json`, and only for an address with a version.

## Considered Options

- **A version written by hand beside each address, with a test that refuses a former one:** rejected as the rule for every model. The giant had it first (PR #265). Each new export of a model would change a line of code too, and several portfolios are built at once.
- **Keeping the models without a version:** rejected. A visitor who came before would keep the former model for a year, with code that expects the new one.
- **Letting the browser show what it kept and ask in the background:** rejected. For one visit, the new code would draw the former model.
- **Importing the models, for the bundler to name them:** rejected. They would leave `public/`, where the scripts of Blender write them and the tests read them.

## Consequences

- What loads or preloads a model without `useModel` goes through `modelAddress`: two addresses for one model would load it twice.
- A first visit is not faster. Only the next ones are.
- `next dev` and `next start` do not send the header: it is checked on Vercel.
