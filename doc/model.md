# Model — Gauss's Law

Educator-facing description of what this simulation models. For the code, see
[implementation-notes.md](implementation-notes.md).

## Overview

Gauss's law says that the total electric flux out of a closed surface is the net charge inside divided by ε₀.
Students should leave able to

- compute the signed flux through a flat patch, and say why half the flux needs a 60° tilt and not 45°;
- explain how a strong field on a surface can go with zero total flux;
- predict when reshaping a surface changes the total flux and when it does not;
- use several surfaces to locate net charge, and say what those readings cannot tell them.

Charges are in nanocoulombs. One nanocoulomb divided by ε₀ is 113 N·m²/C.

## Surface Patch

| Quantity | Range | Start |
|---|---|---|
| Field strength E | 20 to 200 N/C | 100 N/C |
| Side of the square patch | 0.5 to 1.0 m | 1.0 m |
| Tilt θ between the field and the normal | 0° to 180° | 0° |

The flux is Φ = E A cos θ. The area the field sees is A |cos θ|. Past 90° the field crosses against the normal and the
flux is negative. A goal counts as met when cos θ is within 0.01 of it, so only 60° gives half and only 90° gives
zero. Any tilt from 172° up counts as the most negative flux, because cos θ hardly changes there.

## Closed Surface

One charge (−4 to 4 nC) moves in the horizontal plane through the middle of a cube (edge 0.4 to 1.6 m). The flux
through a face is q Ω / (4π ε₀), where Ω is the solid angle the face fills as seen from the charge. This is exact.

With the charge outside, the near face takes flux in and the others let it out, and the six add up to zero. With the charge
inside, the faces share q/ε₀. Moving the charge changes the shares but not the sum. On a wall the flux of a point
charge is not defined, and the simulation says so and gives no number.

## Deform

Three charges (A +3 nC, B −2 nC, C +1 nC) sit at the mid-height of a closed surface 1.2 m tall. Eight handles set how
far the surface reaches in eight directions, from 0.3 to 1.2 m, with a smooth curve between them.

The surface is covered by 32, 128, 512 or 2048 flat tiles. Each contributes the field at its middle times its
area and the cosine of the angle to its normal. Their sum approaches the charge inside divided by ε₀ as the tiles get smaller. The
difference is an error of the calculation, not of the law. It is largest when a charge is close to the
surface, where the field varies a lot across one tile.

A charge within 2 cm of the surface counts as being on it, and no total is given.

## Mystery Charges

Two spheres overlap and make three regions: in A only, in both, and in B only. The meter reads the flux through
sphere A, sphere B, or the outer skin around both. Each reading gives the sum of the net charges inside:

- sphere A: (A only) + (both)
- sphere B: (both) + (B only)
- outer skin: (A only) + (both) + (B only)

Three readings fix three unknowns; any two leave a family of answers. For example, after measuring A and B, adding 1 nC to
"A only" and "B only" and taking 1 nC from "both" changes neither reading. When an answer fits but is not the
only one that does, the simulation gives another that fits.

Every case has one region holding two charges that cancel, and one charge outside both spheres. Neither
shows up in the readings. The charges appear once the net charges are settled. Each of the 40 case numbers always gives
the same charges, so a class can discuss one case.

## Simplifications and assumptions

- All charges are fixed points in empty space. Nothing conducts, and charges do not push each other.
- Charges and the centers of the surfaces lie in one horizontal plane, which is the plane drawn.
- Field arrows on the cube show the true direction. Their length levels off for strong fields.
- On the Deform screen only the upper half of the surface is drawn. The lower half carries the same flux.
- The flux meter has no noise or offset.

## References

- E. M. Purcell and D. J. Morin, *Electricity and Magnetism*, 3rd ed., chapter 1.
- D. J. Griffiths, *Introduction to Electrodynamics*, section on Gauss's law.
