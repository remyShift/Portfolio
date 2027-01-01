# Models are compressed with Meshopt, and the site lets WebAssembly in

Rémy still found the giant slow to appear at a first visit, and most of that wait is the download of his model. A model can now be compressed with Meshopt, which divides the giant by almost two: the file of the first image goes from 957 to 511 KB as Vercel sends it. Its decoder is WebAssembly, which the content security policy refused until now (ADR 0006). Rémy agreed to let it in on 1 January 2027. The policy allows `'wasm-unsafe-eval'` and nothing wider: a text still cannot run as code.

`scripts/compress-model.mjs` compresses what `models/lighter.py` wrote. Nothing is rounded: each triangle and each image comes back as it was, and the scene draws the same picture. Only the order of the points changes. `createModelLoader`, in `src/scene/modelLoader.ts`, reads a model whether it is compressed or not.

## Considered Options

- **Draco:** rejected. It is slightly smaller, but its decoder is much larger, comes in a file of its own and takes longer on a phone. It needs WebAssembly too.
- **Rounding the numbers further, as the tools that compress a whole model do:** rejected. It spares about 5 % more, and a visitor could see it.
- **A tool that does it all, such as gltf-transform or gltfpack:** rejected. They move and scale the pieces to write smaller numbers, and the scene of the giant reads those numbers: the sides of his jacket say how far from the zip each point is.
- **Loading the decoder only for a compressed model:** rejected for now. It would be asked for once the model has come, and add a round trip to the wait that it shortens.

## Consequences

- Every page with a model carries the decoder, about 7 KB once compressed.
- The giant and the wheel are compressed: the wheel goes from 268 KB gzipped for seven miniatures to 135 KB for eight. Another model gets the same with one call to `compress` after `make_lighter`, once its `three.js` loader is `createModelLoader`.
- The scripts of Blender need Node and the packages of the site to write a compressed model.
- A browser without WebAssembly shows the giant as a page to read, as it does without 3D.
