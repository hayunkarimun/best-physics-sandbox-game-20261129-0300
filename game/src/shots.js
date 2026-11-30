// shots.js — the four screenshot scenes. Each one builds a real bridge with the real
// tools, then steps the real physics forward a fixed number of frames, so the frame
// is what a short game really looks like. Same scene, same frame, every run.
import { addJoint, placeBeam, sendVehicle, stepWorld } from './bridge.js';

function deckPoints(world) {
  const pts = [];
  for (let x = 430; x <= 850; x += 60) {
    const anchor = world.anchors.find((a) => a.x === x && a.y === 560);
    pts.push(anchor || addJoint(world, x, 560));
  }
  return pts;
}

function buildTruss(world, withTop) {
  const deck = deckPoints(world);
  for (let i = 0; i < deck.length - 1; i += 1) placeBeam(world, deck[i], deck[i + 1]);
  if (!withTop) return deck;
  const top = [];
  for (let x = 490; x <= 790; x += 60) top.push(addJoint(world, x, 500));
  for (let i = 0; i < top.length - 1; i += 1) placeBeam(world, top[i], top[i + 1]);
  for (let i = 0; i < top.length; i += 1) {
    placeBeam(world, deck[i + 1], top[i]);
    placeBeam(world, top[i], deck[i + 2]);
  }
  return deck;
}

function step(world, frames) {
  for (let i = 0; i < frames; i += 1) stepWorld(world);
}

export function applyShot(world, shot) {
  world.budget = 999;
  if (shot === 'build') {
    // Half a truss: the player mid-build, ghost beam preview on. Only the joints
    // the player has placed exist — unconnected joints would just fall in the river.
    const left = world.anchors.find((a) => a.x === 430 && a.y === 560);
    const j1 = addJoint(world, 490, 560);
    const j2 = addJoint(world, 550, 560);
    const top = addJoint(world, 490, 500);
    placeBeam(world, left, j1);
    placeBeam(world, j1, j2);
    placeBeam(world, j1, top);
    placeBeam(world, top, j2);
    world.tool = 'beam';
    world.selected = j2;
    world.ghost = { x: 610, y: 560 };
    world.message = 'Click two points to place a beam. Triangles hold!';
    step(world, 30);
  } else if (shot === 'cross') {
    buildTruss(world, true);
    sendVehicle(world, 'car');
    step(world, 200);
    world.message = 'The car is crossing YOUR bridge!';
  } else if (shot === 'collapse') {
    // Flat deck only, no triangles, rotten wood — the heavy truck snaps it mid-span.
    buildTruss(world, false);
    for (const beam of world.beams) {
      beam.material = { ...beam.material, breakStrain: 0.03, color: '#c98a4b' };
    }
    sendVehicle(world, 'truck');
    step(world, 320);
    world.message = 'SNAP! A beam broke under the load.';
  } else {
    // play: a starter truss the player can extend, car waiting at the start line.
    buildTruss(world, true);
    step(world, 40);
    world.message = 'Build, then press V to send the car across!';
  }
  world.budget = Math.max(world.budget, 120);
}
