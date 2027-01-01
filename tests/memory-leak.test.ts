/**
 * Memory-leak regression suite (fleet standard).
 *
 * List every model/view object that links Properties, adds listeners, or owns child
 * nodes, with a factory that builds a fresh instance. The shared harness in
 * tests/helpers/memoryLeak.ts (template-owned) checks that each one is garbage
 * collected after dispose() and leaves no survivors across repeated cycles
 * (idempotentDispose: true also checks a second dispose()). Add sim-specific leak
 * tests below using forceGC().
 */

import { ClosedSurfaceModel } from "../src/closed-surface/model/ClosedSurfaceModel.js";
import { ChoiceCheck } from "../src/common/model/ChoiceCheck.js";
import { DeformModel } from "../src/deform/model/DeformModel.js";
import { MysteryChargesModel } from "../src/mystery-charges/model/MysteryChargesModel.js";
import { SurfacePatchModel } from "../src/surface-patch/model/SurfacePatchModel.js";
import { describeDisposalLeaks } from "./helpers/memoryLeak.js";

describeDisposalLeaks([
  { name: "ChoiceCheck", create: () => new ChoiceCheck<string>("a") },
  { name: "SurfacePatchModel", create: () => new SurfacePatchModel() },
  { name: "ClosedSurfaceModel", create: () => new ClosedSurfaceModel() },
  { name: "DeformModel", create: () => new DeformModel() },
  { name: "MysteryChargesModel", create: () => new MysteryChargesModel() },
]);
