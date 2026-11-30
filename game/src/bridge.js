// BridgeWorld: the build state — anchors, joints, beams, budget, score and vehicles.
// The player spends wood/steel to span the gap; every crossing that survives scores.
import { ANCHORS, BEAM_COST, GROUND_Y, MATERIALS, START_BUDGET, VEHICLES } from './config.js';
import { addBeam, addPoint, createEngine, stepEngine } from './physics.js';
import { spawnVehicle, vehicleStatus } from './vehicle.js';

export function createWorld() {
  const engine = createEngine();
  const anchors = ANCHORS.map((a) => {
    const p = addPoint(engine, a.x, a.y, true);
    p.anchor = true;
    return p;
  });
  return {
    engine, anchors, joints: [], beams: [], vehicles: [],
    budget: START_BUDGET, spent: 0, crossings: 0, collapses: 0,
    tool: 'beam', material: 'wood', message: 'Click two points to place a beam.',
    selected: null, ghost: null, paused: false, shake: 0,
  };
}

export function worldPoints(world) {
  return [...world.anchors, ...world.joints];
}

export function nearestPoint(world, x, y, maxDist = 30) {
  let best = null, bestD = maxDist;
  for (const p of worldPoints(world)) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) { best = p; bestD = d; }
  }
  return best;
}

export function addJoint(world, x, y) {
  const snapped = nearestPoint(world, x, y, 18);
  if (snapped) return snapped;
  const p = addPoint(world.engine, x, y, false);
  p.joint = true;
  world.joints.push(p);
  return p;
}

export function placeBeam(world, a, b) {
  if (a === b) return null;
  const mat = MATERIALS[world.material];
  if (world.budget < mat.cost) { world.message = 'Not enough budget! Earn crossings or clear.'; return null; }
  for (const beam of world.beams) {
    if (!beam.broken && ((beam.a === a && beam.b === b) || (beam.a === b && beam.b === a))) return null;
  }
  const beam = addBeam(world.engine, a, b, mat);
  world.beams.push(beam);
  world.budget -= mat.cost; world.spent += mat.cost;
  world.message = `${mat.name} placed — ${mat.cost} wood. ${world.budget} left.`;
  return beam;
}

export function eraseAt(world, x, y) {
  let removed = 0;
  for (const beam of world.beams) {
    if (beam.broken) continue;
    const mx = (beam.a.x + beam.b.x) / 2, my = (beam.a.y + beam.b.y) / 2;
    if (Math.hypot(mx - x, my - y) < 26) { beam.broken = true; removed += 1; world.budget += 5; }
  }
  if (removed) world.message = `Removed ${removed} beam(s), +${removed * 5} refund.`;
  return removed;
}

export function sendVehicle(world, kind) {
  if (world.vehicles.length > 0) { world.message = 'A vehicle is already on the bridge!'; return null; }
  const v = spawnVehicle(world.engine, kind, 300, GROUND_Y);
  v.drive = true;
  world.vehicles.push(v);
  world.message = `A ${VEHICLES[kind].name} is rolling — hold your breath!`;
  return v;
}

export function dropCrate(world, x, y) {
  const p = addPoint(world.engine, x, y, false);
  p.r = 16; p.crate = true;
  world.joints.push(p);
  world.message = 'Crate dropped — load test!';
  return p;
}

export function clearBuild(world) {
  world.engine.beams = world.engine.beams.filter((b) => b.material.breakStrain > 5);
  world.beams = [];
  world.joints = world.joints.filter((j) => j.crate);
  world.engine.points = world.engine.points.filter((p) => p.anchor || p.fixed || p.crate || world.vehicles.flatMap((v) => [v.body, ...v.wheels]).includes(p));
  world.budget = START_BUDGET; world.spent = 0;
  world.message = 'Cleared. Budget refunded — build again, stronger.';
}

export function stepWorld(world) {
  if (world.paused) return;
  const before = world.engine.beams.filter((b) => !b.broken).length;
  stepEngine(world.engine, world.vehicles);
  const after = world.engine.beams.filter((b) => !b.broken).length;
  if (after < before) { world.collapses += 1; world.shake = 8; world.message = 'SNAP! A beam broke under the load.'; }
  if (world.shake > 0) world.shake -= 0.5;
  for (const v of [...world.vehicles]) {
    const status = vehicleStatus(v);
    if (status === 'crossed' && !v.crossed) {
      v.crossed = true; v.drive = false;
      world.crossings += 1; world.budget += 40;
      world.message = `CROSSED! +1 crossing, +40 budget. Total: ${world.crossings}`;
    } else if (status === 'fell' && !v.fell) {
      v.fell = true; v.drive = false;
      world.message = 'Splash! The vehicle fell in the river. Reinforce and retry.';
    }
  }
  world.vehicles = world.vehicles.filter((v) => !(v.crossed && v.wheels[1].x > 1150) && !(v.fell && v.body.y > 700));
}
