// input.js — mouse and keyboard tools: pick beam / joint / erase, snap to anchors and
// grid, ghost-preview a beam, send vehicles, drop a load-test crate.
import { GRID, SNAP } from './config.js';
import { addJoint, eraseAt, nearestPoint, placeBeam } from './bridge.js';

export function snapToGrid(x, y) {
  return { x: Math.round(x / GRID) * GRID, y: Math.round(y / GRID) * GRID };
}

export function attachInput(canvas, world, ui) {
  let mouse = { x: 0, y: 0 };
  function toWorld(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 720,
    };
  }
  canvas.addEventListener('mousemove', (event) => {
    mouse = toWorld(event);
    if (world.tool === 'beam' && world.selected) {
      const near = nearestPoint(world, mouse.x, mouse.y, SNAP);
      world.ghost = near ? { x: near.x, y: near.y } : snapToGrid(mouse.x, mouse.y);
    } else world.ghost = null;
  });
  canvas.addEventListener('click', (event) => {
    const p = toWorld(event);
    if (world.tool === 'beam') {
      const near = nearestPoint(world, p.x, p.y, SNAP);
      const target = near || addJoint(world, ...Object.values(snapToGrid(p.x, p.y)));
      if (!world.selected) { world.selected = target; world.message = 'First point set — click a second point.'; }
      else {
        const placed = placeBeam(world, world.selected, target);
        world.selected = placed ? null : target;
        if (!placed && world.selected) world.message = 'Pick a different second point.';
      }
    } else if (world.tool === 'joint') {
      addJoint(world, ...Object.values(snapToGrid(p.x, p.y)));
      world.message = 'Joint placed. Switch to Beam to connect it.';
    } else if (world.tool === 'erase') {
      eraseAt(world, p.x, p.y);
    }
  });
  canvas.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    world.selected = null; world.ghost = null;
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'b') ui.setTool('beam');
    else if (key === 'j') ui.setTool('joint');
    else if (key === 'e') ui.setTool('erase');
    else if (key === 'v') ui.sendVehicle('car');
    else if (key === 't') ui.sendVehicle('truck');
    else if (key === ' ') { event.preventDefault(); world.paused = !world.paused; }
    else if (key === 'r') ui.reset();
    else if (key === 'escape') { world.selected = null; world.ghost = null; }
  });
  return { get mouse() { return mouse; } };
}
