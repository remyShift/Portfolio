# The page computes a light cloth that carries the real one

Rémy asked for clothes as true to life in the way they move as in the way they look. The three shapes of ADR 0019 made them swing, but a real fabric folds, slides and comes back late. A garment of the fitting room is now a cloth that the page computes at each image, and it replaces the option that ADR 0019 rejected, eight thousand points being too many for a phone.

Only a few hundred are computed. `cloth/cage.ts` spreads them over the garment, and each holds the ones around it through the fabric, never through the air: two sleeves side by side do not know each other. Every point of the real garment follows the four closest along the cloth. In the scene, these points are bones (`scene/bones.ts`), which turn as the fabric around them, so the graphics card moves the folds, their light and their shadow as it would the skin of a character. The fine folds come from Blender, where a simulation four times finer than the model is kept in two pictures. So there are two cloths: one that is fine and still, and one that is light and moves it.

`cloth/cloth.ts` takes small steps, 360 for a second, which keep a cloth from stretching better than long ones that are refined. The weave takes its speed away almost at once, apart from the air that pushes it: a cloth that swings back looks like rubber. What pushes it is real too, and `scene/pushes.ts` says it in the axes of the avatar: the weight that goes when gravity does, the weight that pulls aside as he leans, the air that comes up as the page goes down, and his own turns. Nothing of it moves the cloth when he is still: it is already where its weight took it.

The avatar holds one pose, so the place of the body that a point can touch never changes. Blender finds it once, and the model keeps it for each point: which way is out, and how far. It is one sum for each point instead of a search through the body. A garment holds at its collar or its belt, rubs a little where it lies on him, and is free elsewhere (`cloth/held.ts`).

A cloth is not lit as plastic either. `scene/fabric.ts` takes the gloss away and gives back what its fibres do: light that goes a little further around a fold, and a soft shine where the fabric turns away from the eye.

The first outfit has it. The others keep their three shapes until theirs is made: `scene/clothOnBody.ts` computes a garment when its model says what is under it.

## Considered Options

- **Jolt Physics:** kept for later, if ours fell short. It is the one engine in JavaScript that does cloth on a character well, but all of a physics engine, in WebAssembly, for two garments on a body that does not move.
- **three-drape and three-simplecloth:** rejected. They compute on the graphics card with WebGPU, when the site draws with WebGL, and the first is far too slow without it.
- **Every point of the garment in the simulation:** rejected, as in ADR 0019.
- **A recording of the simulation, played back:** rejected. It would weigh more than the model, and would not answer the visitor.

## Consequences

- The cage is made when the model arrives. Its spacing, in `clothOnBody.ts`, is what trades the finesse of the movement for the time it takes.
- A point only knows one place of the body. Far from where it fell it may go a little through: no skin is under the clothes, so nothing shows.
- Two garments do not push each other: the top stays out of the trousers where they fell, not where they go.
- A change in `pose.py` still asks for all the clothes to fall again.
