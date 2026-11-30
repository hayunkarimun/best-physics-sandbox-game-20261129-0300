// render.js — draws the whole scene: sky, cliffs, river, beams coloured by stress,
// joints, vehicles, debris, ghost preview and the in-canvas score banner.
import { GAP, GROUND_Y, RIVER_Y, VIEW, WARN_STRAIN } from './config.js';

export function drawWorld(ctx, world) {
  const shakeX = world.shake ? (Math.random() - 0.5) * world.shake : 0;
  const shakeY = world.shake ? (Math.random() - 0.5) * world.shake : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);
  drawSky(ctx);
  drawCliffs(ctx);
  drawRiver(ctx, world.engine.time);
  drawBeams(ctx, world);
  drawJoints(ctx, world);
  drawVehicles(ctx, world);
  drawParticles(ctx, world.engine.particles);
  drawGhost(ctx, world);
  ctx.restore();
  drawBanner(ctx, world);
}

function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#8ec9ee'); g.addColorStop(0.6, '#cfe8f7'); g.addColorStop(1, '#f7e8c9');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.arc(1120, 90, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  cloud(ctx, 220, 110, 1); cloud(ctx, 640, 70, 0.7); cloud(ctx, 980, 170, 0.8);
  // Distant hills
  ctx.fillStyle = '#a8c69f';
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.quadraticCurveTo(200, 460, 430, 560);
  ctx.quadraticCurveTo(640, 480, 850, 560); ctx.quadraticCurveTo(1080, 470, 1280, 560);
  ctx.lineTo(1280, 720); ctx.lineTo(0, 720); ctx.fill();
}

function cloud(ctx, x, y, s) {
  ctx.beginPath();
  ctx.arc(x, y, 26 * s, 0, Math.PI * 2); ctx.arc(x + 30 * s, y - 8 * s, 22 * s, 0, Math.PI * 2);
  ctx.arc(x + 62 * s, y, 26 * s, 0, Math.PI * 2); ctx.fill();
}

function drawCliffs(ctx) {
  // Left cliff
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(0, GROUND_Y, GAP.left, 160);
  ctx.fillStyle = '#6f9e57';
  ctx.fillRect(0, GROUND_Y - 6, GAP.left, 12);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(GAP.left - 14, GROUND_Y, 14, 160);
  // Right cliff
  ctx.fillStyle = '#8a6a45';
  ctx.fillRect(GAP.right, GROUND_Y, 1280 - GAP.right, 160);
  ctx.fillStyle = '#6f9e57';
  ctx.fillRect(GAP.right, GROUND_Y - 6, 1280 - GAP.right, 12);
  ctx.fillStyle = '#7a5a38';
  ctx.fillRect(GAP.right, GROUND_Y, 14, 160);
  // Grass tufts
  ctx.strokeStyle = '#5d8a48'; ctx.lineWidth = 2;
  for (const x of [60, 150, 260, 350, 950, 1060, 1180]) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y - 6); ctx.lineTo(x - 4, GROUND_Y - 18);
    ctx.moveTo(x + 6, GROUND_Y - 6); ctx.lineTo(x + 10, GROUND_Y - 16); ctx.stroke();
  }
  // Danger sign on the gap
  ctx.fillStyle = '#f1c40f';
  ctx.fillRect(600, 500, 80, 34);
  ctx.fillStyle = '#222'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('GAP AHEAD', 640, 522);
}

function drawRiver(ctx, time) {
  ctx.fillStyle = '#3d8fc4';
  ctx.fillRect(GAP.left, RIVER_Y, GAP.right - GAP.left, 72);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const y = RIVER_Y + 12 + i * 14;
    ctx.beginPath();
    for (let x = GAP.left + 10; x < GAP.right - 10; x += 18) {
      ctx.lineTo(x, y + Math.sin((x + time * 2 + i * 40) / 30) * 3);
    }
    ctx.stroke();
  }
}

function stressColor(beam) {
  const s = Math.abs(beam.strain || 0);
  if (beam.flash > 0.3) return '#ff2222';
  if (s > WARN_STRAIN) return '#e67e22';
  if (s > WARN_STRAIN / 2) return '#f1c40f';
  return beam.material.color;
}

function drawBeams(ctx, world) {
  for (const beam of world.engine.beams) {
    if (beam.broken) continue;
    const isVehicle = beam.material.breakStrain > 5;
    ctx.strokeStyle = isVehicle ? '#2c3e50' : stressColor(beam);
    ctx.lineWidth = isVehicle ? 4 : 7;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(beam.a.x, beam.a.y); ctx.lineTo(beam.b.x, beam.b.y); ctx.stroke();
    if (!isVehicle) {
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(beam.a.x, beam.a.y - 1); ctx.lineTo(beam.b.x, beam.b.y - 1); ctx.stroke();
    }
  }
}

function drawJoints(ctx, world) {
  for (const p of world.anchors) {
    ctx.fillStyle = '#34495e';
    ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ecf0f1';
    ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const p of world.joints) {
    if (p.crate) {
      ctx.fillStyle = '#8e44ad';
      ctx.fillRect(p.x - 16, p.y - 16, 32, 32);
      ctx.strokeStyle = '#5e3370'; ctx.lineWidth = 2;
      ctx.strokeRect(p.x - 16, p.y - 16, 32, 32);
      continue;
    }
    ctx.fillStyle = '#e67e22';
    ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
}

function drawVehicles(ctx, world) {
  for (const v of world.vehicles) {
    const [rear, front] = v.wheels;
    const body = v.body;
    ctx.fillStyle = v.spec.color;
    ctx.beginPath();
    ctx.moveTo(rear.x - 6, rear.y - 4); ctx.lineTo(front.x + 6, front.y - 4);
    ctx.lineTo(body.x + 18, body.y + 6); ctx.lineTo(body.x - 18, body.y + 6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#bfe3f2';
    ctx.fillRect(body.x - 12, body.y - 2, 24, 10);
    for (const w of v.wheels) {
      ctx.fillStyle = '#222';
      ctx.beginPath(); ctx.arc(w.x, w.y, v.spec.wheelR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#95a5a6';
      ctx.beginPath(); ctx.arc(w.x, w.y, 6, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawParticles(ctx, particles) {
  for (const pt of particles) {
    ctx.globalAlpha = Math.max(0, pt.life / 50);
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - 3, pt.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
}

function drawGhost(ctx, world) {
  if (!world.selected || !world.ghost) return;
  ctx.strokeStyle = 'rgba(46,204,113,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
  ctx.beginPath(); ctx.moveTo(world.selected.x, world.selected.y);
  ctx.lineTo(world.ghost.x, world.ghost.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(46,204,113,0.9)';
  ctx.beginPath(); ctx.arc(world.ghost.x, world.ghost.y, 6, 0, Math.PI * 2); ctx.fill();
}

function drawBanner(ctx, world) {
  ctx.fillStyle = 'rgba(20,30,45,0.82)';
  ctx.fillRect(16, 76, 330, 92);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`Crossings: ${world.crossings}   Budget: ${world.budget}`, 30, 106);
  ctx.font = '15px sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(`Beams: ${world.beams.filter((b) => !b.broken).length}  Collapses: ${world.collapses}`, 30, 132);
  ctx.fillStyle = '#dfe9f2'; ctx.font = '14px sans-serif';
  ctx.fillText(world.message.slice(0, 44), 30, 156);
  if (world.crossings > 0) {
    ctx.fillStyle = '#2ecc71'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`BRIDGE HELD! ${world.crossings} CROSSING${world.crossings > 1 ? 'S' : ''}`, 640, 120);
  }
}
