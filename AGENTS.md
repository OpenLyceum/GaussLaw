# AGENTS.md — Gauss's Law

Sim-specific context for AI assistants. General SceneryStack guidance: [OpenLyceum/.github/AGENTS.md](https://github.com/OpenLyceum/.github/blob/main/AGENTS.md).
Physics for educators: [doc/model.md](doc/model.md). Architecture, design decisions and test coverage: [doc/implementation-notes.md](doc/implementation-notes.md).

## Project

Gauss's Law (`gauss-law`) has four screens: Surface Patch, Closed Surface, Deform, and Mystery Charges. All four use point charges or fields in three dimensions, drawn in one plane.

## Key files

| File | Purpose |
|---|---|
| `src/GaussLawConstants.ts` | Ranges, defaults and tolerances |
| `src/common/model/electrostatics.ts` | Point-charge field, and exact flux through a rectangle |
| `src/common/model/ChoiceCheck.ts` | Live choice and submitted answer |
| `src/common/view/ChargeNode.ts` | Charge that moves by pointer or arrow keys |
| `src/common/view/createPredictionControls.ts` | Question, Check button and verdict |
| `src/surface-patch/model/SurfacePatchModel.ts` | E A cos θ, recorded points and goals |
| `src/closed-surface/model/ClosedSurfaceModel.ts` | Flux through each face of a cube |
| `src/deform/model/surfaceMesh.ts` | Outline through the handles, flat tiles, distance to the surface |
| `src/deform/model/DeformModel.ts` | Tile sum, charge inside, prediction against a saved start |
| `src/mystery-charges/model/mysteryCases.ts` | Seeded hidden charges |
| `src/mystery-charges/model/MysteryChargesModel.ts` | Readings and the judgment of an answer |

## Traps

- **The prefix is `GaussLaw`, with two s's.** The template's generator makes `GausssLaw` from the title's apostrophe.
- **Don't replace the surfaces with 2D curves.** A 1/r² field does not obey Gauss's law along a closed curve. The views are cross-sections of solid surfaces.
- **Flux is null, not zero, when a charge is on a surface.** Check for null before giving a sign or a total.
- **Keep walls on the charge grid.** The cube's edge changes in steps of 0.1 m and charges snap to 0.05 m, so a charge can sit exactly on a wall.
- **Mesh sizes must be multiples of 4.** Otherwise a tile's middle can be at the height of the charges and may land on one.
- **Judge a mystery answer only against the readings taken.** Saying "wrong" about a charge that no reading rules out would contradict the lesson.
- **Changing `createMysteryCase` changes every case number**, and teachers may have written those down.
- The Simulation preferences tab is empty; `GaussLawPreferencesNode` gives its content 1 × 1 bounds so keyboard focus highlights do not assert.

## Accessibility

- Totals and hidden charges are left out of the screen summaries until they are shown on screen.
- Surface handles are sliders to the keyboard. After a key press they announce only the charges that crossed the surface.

## Testing

Run the unit and leak tests with `npm test`, and fuzz with a few seeds: `FUZZ_SEED=n FUZZ_PORT=<free port> npm run test:fuzz:quick`.

## Compliance carve-outs

None yet.
