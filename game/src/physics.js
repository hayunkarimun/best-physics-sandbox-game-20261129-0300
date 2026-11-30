// Verlet point-and-beam physics: the whole engine. Points fall under gravity, beams
// hold their rest length as distance constraints, and a beam snaps when stretched or
// compressed past its material limit. Collisions are circles vs ground and vs beams.
import { GRAVITY, PHYSICS_STEPS, GROUND_Y, GAP, RIVER_Y } from './config.js';

export function createEngine() {
  return { points: [], beams: [], particles: [], time: 0 };
}

export function addPoint(engine, x, y, fixed = false) {
  const p = { x, y, px: x, py: y, fixed, r: 5 };
  engine.points.push(p);
  return p;
}

export function addBeam(engine, a, b, material) {
  const rest = Math.hypot(b.x - a.x, b.y - a.y);
  const beam = { a, b, rest, material, broken: false, strain: 0, flash: 0 };
  engine.beams.push(beam);
  return beam;
}

/** Distance between a point and a segment, with the closest point on the segment. */
export function closestOnSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  return { x: ax + dx * t, y: ay + dy * t, t };
}

function collidePoint(p) {
  // Cliff tops and the ground under the gap's river bed.
  const overGap = p.x > GAP.left && p.x < GAP.right;
  const floor = overGap ? RIVER_Y + 46 : GROUND_Y;
  if (p.y + p.r > floor) { p.y = floor - p.r; p.py = p.y; }
  if (p.x < p.r) { p.x = p.r; p.px = p.x; }
  if (p.x > 1280 - p.r) { p.x = 1280 - p.r; p.px = p.x; }
  if (p.y < p.r) { p.y = p.r; p.py = p.y; }
}

function collideWithBeams(engine, p) {
  for (const beam of engine.beams) {
    if (beam.broken) continue;
    const c = closestOnSegment(p.x, p.y, beam.a.x, beam.a.y, beam.b.x, beam.b.y);
    const dx = p.x - c.x, dy = p.y - c.y;
    const d = Math.hypot(dx, dy);
    const min = p.r + 3;
    if (d > 0.01 && d < min) {
      p.x = c.x + (dx / d) * min;
      p.y = c.y + (dy / d) * min;
    }
  }
}

/**
 * Wheels roll ON TOP of beams like a road: rest the wheel on the highest beam
 * surface beneath it (vertical resolution, not the segment normal — the normal
 * of a sagging deck pushes the wheel backwards and wedges it at the entrance).
 */
function supportWheel(engine, p) {
  let best = null;
  for (const beam of engine.beams) {
    if (beam.broken) continue;
    // The road height is the beam's y at the wheel's x: only near-horizontal
    // beams count, so a vertical or steep diagonal beside the wheel can never
    // lift it (the closest-point version climbed the truss to the top chord).
    if (Math.abs(beam.b.x - beam.a.x) < 12) continue;
    if (p.x < Math.min(beam.a.x, beam.b.x) - 2 || p.x > Math.max(beam.a.x, beam.b.x) + 2) continue;
    const t = (p.x - beam.a.x) / (beam.b.x - beam.a.x);
    const yAt = beam.a.y + t * (beam.b.y - beam.a.y);
    if (yAt <= p.y) continue; // beam must be below the wheel centre
    const gap = yAt - p.y;
    if (gap > p.r + 4) continue; // too far below to be the road
    // Nearest surface below wins: the deck under the wheel beats a diagonal
    // rising away from it, so the wheel stays on the road.
    if (best === null || gap < best.gap) best = { gap, y: yAt - p.r - 2 };
  }
  if (best !== null && p.y > best.y) { p.y = best.y; p.py = p.y; }
}

export function stepEngine(engine, vehicles) {
  engine.time += 1;
  for (const p of engine.points) {
    if (p.fixed) continue;
    const vx = (p.x - p.px) * 0.995, vy = (p.y - p.py) * 0.995;
    p.px = p.x; p.py = p.y;
    p.x += vx; p.y += vy + GRAVITY;
  }
  for (const v of vehicles) if (v.drive) driveVehicle(v, engine);
  for (let i = 0; i < PHYSICS_STEPS; i += 1) {
    for (const beam of engine.beams) {
      if (beam.broken) continue;
      const dx = beam.b.x - beam.a.x, dy = beam.b.y - beam.a.y;
      const d = Math.hypot(dx, dy) || 0.001;
      beam.strain = (d - beam.rest) / beam.rest;
      const diff = (d - beam.rest) / d;
      const wa = beam.a.fixed ? 0 : 0.5, wb = beam.b.fixed ? 0 : 0.5;
      const sum = wa + wb || 1;
      beam.a.x += dx * diff * (wa / sum); beam.a.y += dy * diff * (wa / sum);
      beam.b.x -= dx * diff * (wb / sum); beam.b.y -= dy * diff * (wb / sum);
    }
    for (const p of engine.points) {
      if (p.fixed) continue; // anchors never move; ground collision would shift them
      collidePoint(p);
      if (p.wheel) supportWheel(engine, p);
      else if (!p.noBeamCollide) collideWithBeams(engine, p);
    }
  }
  // Snap beams whose strain passed the material limit, with a debris burst.
  for (const beam of engine.beams) {
    if (beam.broken) continue;
    if (Math.abs(beam.strain) > beam.material.breakStrain) {
      beam.broken = true; beam.flash = 1;
      const mx = (beam.a.x + beam.b.x) / 2, my = (beam.a.y + beam.b.y) / 2;
      for (let k = 0; k < 10; k += 1) {
        engine.particles.push({
          x: mx, y: my, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3,
          life: 30 + Math.random() * 20, color: beam.material.color,
        });
      }
    } else if (beam.flash > 0) beam.flash -= 0.05;
  }
  for (const pt of engine.particles) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.2; pt.life -= 1; }
  engine.particles = engine.particles.filter((pt) => pt.life > 0);
}

/** Motor force: set each wheel's horizontal velocity toward the target cruise speed.
 * Setting px (not x) keeps Verlet velocity bounded — pushing x directly would
 * accelerate the wheel without limit and smash the bridge like a cannonball. */
function driveVehicle(v, engine) {
  const rear = v.wheels[0];
  const front = v.wheels[1];
  if (!rear || !front) return;
  const dir = Math.sign(front.x - rear.x) || 1;
  for (const w of v.wheels) {
    w.px = w.x - dir * v.spec.speed;
    collidePoint(w); supportWheel(engine, w);
  }
}
