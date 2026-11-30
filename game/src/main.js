// main.js — wires the toolbar to the world and runs the game loop. With ?shot=
// in the URL it plays a fixed screenshot scene instead of free play.
import { createWorld, clearBuild, dropCrate, sendVehicle, stepWorld } from './bridge.js';
import { drawWorld } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const ui = {
  setTool(tool) {
    world.tool = tool; world.selected = null; world.ghost = null;
    document.querySelectorAll('[data-tool]').forEach((b) => b.classList.toggle('active', b.dataset.tool === tool));
    world.message = tool === 'beam' ? 'Click two points to place a beam.'
      : tool === 'joint' ? 'Click to drop a joint, then connect it with beams.'
      : 'Click a beam to remove it (small refund).';
  },
  sendVehicle(kind) { sendVehicle(world, kind); },
  reset() {
    const fresh = createWorld();
    Object.assign(world, fresh);
    ui.setTool('beam');
  },
};

document.querySelectorAll('[data-tool]').forEach((b) => {
  b.addEventListener('click', () => ui.setTool(b.dataset.tool));
});
document.querySelectorAll('[data-material]').forEach((b) => {
  b.addEventListener('click', () => {
    world.material = b.dataset.material;
    document.querySelectorAll('[data-material]').forEach((x) => x.classList.toggle('active', x === b));
  });
});
document.getElementById('send-car').addEventListener('click', () => sendVehicle(world, 'car'));
document.getElementById('send-truck').addEventListener('click', () => sendVehicle(world, 'truck'));
document.getElementById('drop-crate').addEventListener('click', () => dropCrate(world, 640, 300));
document.getElementById('clear').addEventListener('click', () => clearBuild(world));
document.getElementById('pause').addEventListener('click', () => { world.paused = !world.paused; });

attachInput(canvas, world, ui);

if (shot) {
  applyShot(world, shot);
  // Screenshot scenes are frozen frames: draw once, then keep drawing the same state.
  drawWorld(ctx, world);
  status.textContent = `Physics Playground — ${shot} scene. Crossings ${world.crossings}.`;
} else {
  ui.setTool('beam');
  let last = 0;
  function frame(t) {
    if (t - last >= 1000 / 60) { stepWorld(world); last = t; }
    drawWorld(ctx, world);
    status.textContent = `Physics Playground. Crossings ${world.crossings}, budget ${world.budget}. ${world.message}`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
