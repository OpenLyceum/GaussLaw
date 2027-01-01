# Implementation notes — Gauss's Law

Developer-facing notes for `gauss-law`. The physics and every configured number are described for educators in
[model.md](model.md).

## Architecture

```
src/
  common/model/electrostatics.ts   field of a point charge; exact flux through a rectangle
  common/model/ChoiceCheck.ts      a multiple-choice answer with a separate submitted copy
  common/view/                     movable charge, control factories, prediction controls
  surface-patch/                   SurfacePatchModel; side view, view along the field, graph
  closed-surface/                  ClosedSurfaceModel; cube with field arrows, flux bars
  deform/                          surfaceMesh, DeformModel; tinted mesh, handles, totals
  mystery-charges/                 mysteryCases, MysteryChargesModel; spheres, flux meter
```

- There is no clock. Every screen is a function of its settings, so the models have no `step`.
- Each screen has a `*Descriptions.ts` module that builds localized feedback once for the panel, the spoken
  response and the screen summary.

## Key design decisions

- **Solid surfaces.** The views are flat, but the fluxes are for closed surfaces in three dimensions, so point
  charges obey the law exactly.
- **Two independent routes to each total.** Closed Surface shows the total from the charge inside, and the tests check
  that the six solid-angle fluxes add up to it at every grid position. Deform shows both routes to the student.
- **One outline function.** `outlineRadius` defines the drawn outline, the inside test and the mesh. Because the surface is
  a distance for each direction, it cannot cross itself however the handles are set.
- **Area vectors from diagonals.** Half the cross product of a tile's diagonals is its area vector, even when its four
  corners are not in one plane. Neighbors share edges, so the tiles always close.
- **Undefined is null.** `totalFluxProperty`, `faceFluxesProperty`, `enclosedChargeProperty` and `gaussFluxProperty` are
  null while a charge is on a surface.
- **A verdict never outlives its settings.** Submitted answers are withdrawn when a setting they depend on changes.
  Changing the mesh, or repeating an old meter reading, changes no answer and keeps the verdict.
- **Verdicts come from the evidence.** `findAlternative` looks for a change of charges that every metered surface misses. If
  there is one, the answer is reported as one of several that fit.
- **Seeded cases.** `createMysteryCase` uses `Random` with the case number as its seed.
- **Mesh drawing.** Tiles are gathered into eight paths by sign and field strength, which keeps the finest mesh to nine
  nodes and a few outlines.
- **Lifetime.** View nodes live as long as the sim and have no `dispose`. The models define one and are in the leak suite.

## Testing

- `tests/**/model/*.test.ts` covers the field and rectangle flux against a numerical sum, cube faces over the whole grid,
  mesh convergence, charges on surfaces, and all 40 mystery cases.
- `tests/memory-leak.test.ts` covers the models.
- Fuzz with a free port: `FUZZ_SEED=n FUZZ_PORT=5299 npm run test:fuzz:quick`.
