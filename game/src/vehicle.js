// Vehicle factory: a car or truck is two wheel points, an axle beam and a body point
// held above the axle by two struts. Wheels are heavy points, so the bridge feels them.
import { addBeam, addPoint } from './physics.js';
import { VEHICLES } from './config.js';

export function spawnVehicle(engine, kind, startX, startY) {
  const spec = VEHICLES[kind];
  const w = spec.bodyW / 2;
  const rear = addPoint(engine, startX - w + 10, startY - spec.wheelR);
  const front = addPoint(engine, startX + w - 10, startY - spec.wheelR);
  rear.r = spec.wheelR; front.r = spec.wheelR;
  rear.wheel = true; front.wheel = true; // wheels roll on top of beams, see supportWheel
  const body = addPoint(engine, startX, startY - spec.wheelR - spec.bodyH);
  body.r = 8;
  body.noBeamCollide = true; // the cabin passes through the truss bays; only the wheels touch the road
  const axle = addBeam(engine, rear, front, { breakStrain: 10, color: '#333333' });
  addBeam(engine, rear, body, { breakStrain: 10, color: '#333333' });
  addBeam(engine, front, body, { breakStrain: 10, color: '#333333' });
  const vehicle = {
    kind, spec, wheels: [rear, front], body, axle,
    drive: false, done: false, fell: false, crossed: false,
  };
  return vehicle;
}

/** Has the vehicle reached the far cliff, or fallen into the river? */
export function vehicleStatus(vehicle) {
  const front = vehicle.wheels[1];
  const body = vehicle.body;
  if (front.x > 860 && front.y < 570) return 'crossed';
  if (body.y > 640 || front.y > 660) return 'fell';
  return 'driving';
}

export function removeVehicle(engine, vehicle) {
  for (const beam of [vehicle.axle]) {
    const i = engine.beams.indexOf(beam);
    if (i >= 0) engine.beams.splice(i, 1);
  }
  engine.beams = engine.beams.filter((b) => b.a !== vehicle.body && b.b !== vehicle.body);
  engine.points = engine.points.filter((p) => p !== vehicle.body && !vehicle.wheels.includes(p));
}
