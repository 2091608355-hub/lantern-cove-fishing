// Lantern Cove painter: sky, hills, pier, angler, water and every fish.
// All art is drawn with canvas paths — no image files, one consistent style.

import { VIEW, SPOTS, baitById } from './world.js';
import { rodTip } from './state.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function seeded(n) {
  let v = n * 2654435761 % 4294967296;
  return () => { v = (v * 1664525 + 1013904223) % 4294967296; return v / 4294967296; };
}

function drawSky(ctx, s, spot) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.waterY + 40);
  g.addColorStop(0, spot.sky[0]); g.addColorStop(0.62, spot.sky[1]); g.addColorStop(1, spot.sky[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.waterY + 2);
  if (spot.mood === 'night') {
    const rnd = seeded(77);
    ctx.fillStyle = 'rgba(255,250,230,0.9)';
    for (let i = 0; i < 130; i++) {
      const x = rnd() * VIEW.w, y = rnd() * 250, r = rnd() * 1.7 + 0.4;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.t * 0.8 + i));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  const glow = ctx.createRadialGradient(spot.sunX, spot.sunY, 8, spot.sunX, spot.sunY, 190);
  glow.addColorStop(0, spot.mood === 'night' ? 'rgba(244,236,216,0.5)' : 'rgba(255,214,130,0.65)');
  glow.addColorStop(1, 'rgba(255,214,130,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(spot.sunX - 200, spot.sunY - 200, 400, 400);
  ctx.fillStyle = spot.sun;
  ctx.beginPath(); ctx.arc(spot.sunX, spot.sunY, spot.mood === 'night' ? 34 : 42, 0, Math.PI * 2); ctx.fill();
  if (spot.mood === 'night') {
    ctx.fillStyle = 'rgba(190,180,160,0.5)';
    [[-12, -6, 7], [10, 8, 5], [4, -16, 4]].forEach(([dx, dy, r]) => {
      ctx.beginPath(); ctx.arc(spot.sunX + dx, spot.sunY + dy, r, 0, Math.PI * 2); ctx.fill();
    });
  }
  ctx.fillStyle = spot.mood === 'night' ? 'rgba(70,58,110,0.55)' : 'rgba(255,252,246,0.82)';
  const cloud = (x, y, k) => {
    ctx.beginPath();
    ctx.ellipse(x, y, 62 * k, 17 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 42 * k, y + 5 * k, 46 * k, 14 * k, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 46 * k, y + 6 * k, 40 * k, 12 * k, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  cloud(300 + Math.sin(s.t * 0.05) * 14, 84, 1);
  cloud(720 + Math.sin(s.t * 0.04 + 2) * 18, 58, 0.8);
  cloud(1130, 196, 0.66);
  if (spot.mood !== 'night') {
    ctx.strokeStyle = 'rgba(40,60,90,0.75)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 5; i++) {
      const bx = 520 + i * 74 + Math.sin(s.t * 0.6 + i * 2) * 10;
      const by = 104 + (i % 3) * 26 + Math.sin(s.t * 2 + i) * 4;
      const flap = Math.sin(s.t * 7 + i * 1.7) * 6;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by - flap); ctx.quadraticCurveTo(bx - 4, by + 3, bx, by);
      ctx.quadraticCurveTo(bx + 4, by + 3, bx + 13, by - flap);
      ctx.stroke();
    }
  }
}

function drawHills(ctx, s, spot) {
  const ridge = (base, amp, color, seed) => {
    const rnd = seeded(seed);
    const pts = [];
    for (let x = 0; x <= VIEW.w; x += 80) pts.push([x, base - rnd() * amp]);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, VIEW.waterY);
    pts.forEach(([x, y], i) => {
      if (i === 0) ctx.lineTo(x, y);
      else {
        const [px, py] = pts[i - 1];
        ctx.quadraticCurveTo(px + 40, Math.min(py, y) - 14, x, y);
      }
    });
    ctx.lineTo(VIEW.w, VIEW.waterY);
    ctx.closePath(); ctx.fill();
  };
  ridge(292, 118, spot.hillFar, 11 + s.spot * 7);
  ridge(312, 74, spot.hill, 29 + s.spot * 13);
  // pine silhouettes on the near ridge
  ctx.fillStyle = spot.mood === 'night' ? '#1a1436' : 'rgba(24,52,44,0.85)';
  const rnd = seeded(53 + s.spot);
  for (let i = 0; i < 26; i++) {
    const x = 330 + rnd() * 920, y = 306 - rnd() * 34, h = 20 + rnd() * 26;
    ctx.beginPath();
    ctx.moveTo(x, y - h); ctx.lineTo(x - h * 0.26, y); ctx.lineTo(x + h * 0.26, y);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1.6, y, 3.2, 6);
  }
  // little lighthouse on the far point
  const lx = 1188, ly = 300;
  ctx.fillStyle = spot.mood === 'night' ? '#e8e2f2' : '#f6f2e8';
  ctx.beginPath();
  ctx.moveTo(lx - 13, ly); ctx.lineTo(lx - 9, ly - 74); ctx.lineTo(lx + 9, ly - 74); ctx.lineTo(lx + 13, ly);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d8544c';
  ctx.fillRect(lx - 11.4, ly - 52, 22.8, 13);
  ctx.fillRect(lx - 12.6, ly - 26, 25.2, 13);
  ctx.fillStyle = '#2c3248';
  ctx.fillRect(lx - 10, ly - 88, 20, 15);
  ctx.beginPath(); ctx.moveTo(lx - 13, ly - 88); ctx.lineTo(lx, ly - 102); ctx.lineTo(lx + 13, ly - 88); ctx.closePath(); ctx.fill();
  const lampOn = spot.mood !== 'day';
  ctx.fillStyle = lampOn ? '#ffe28a' : '#b8c8d4';
  ctx.beginPath(); ctx.arc(lx, ly - 80, 5.5, 0, Math.PI * 2); ctx.fill();
  if (lampOn) {
    const beam = ctx.createLinearGradient(lx, ly - 80, lx - 330, ly - 40);
    beam.addColorStop(0, 'rgba(255,226,138,0.34)');
    beam.addColorStop(1, 'rgba(255,226,138,0)');
    ctx.fillStyle = beam;
    const sway = Math.sin(s.t * 0.45) * 26;
    ctx.beginPath();
    ctx.moveTo(lx, ly - 80); ctx.lineTo(lx - 340, ly - 74 + sway); ctx.lineTo(lx - 340, ly - 18 + sway);
    ctx.closePath(); ctx.fill();
  }
}

function drawWaterBody(ctx, s, spot) {
  const g = ctx.createLinearGradient(0, VIEW.waterY, 0, VIEW.h);
  g.addColorStop(0, spot.water[0]); g.addColorStop(0.45, spot.water[1]); g.addColorStop(1, spot.water[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, VIEW.waterY, VIEW.w, VIEW.h - VIEW.waterY);
  // sun path sparkles
  ctx.fillStyle = spot.mood === 'night' ? 'rgba(230,238,255,0.35)' : 'rgba(255,230,160,0.4)';
  const rnd = seeded(91);
  for (let i = 0; i < 46; i++) {
    const x = spot.sunX - 90 + rnd() * 180 + Math.sin(s.t * 1.6 + i * 2.4) * 7;
    const y = VIEW.waterY + 8 + rnd() * 120;
    const w = 8 + rnd() * 26 * (1 - (y - VIEW.waterY) / 220);
    ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(s.t * 2 + i));
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  ctx.globalAlpha = 1;
  // light rays slanting into the deep
  ctx.fillStyle = spot.mood === 'night' ? 'rgba(150,180,255,0.05)' : 'rgba(255,246,200,0.07)';
  for (let i = 0; i < 6; i++) {
    const x = 420 + i * 150 + Math.sin(s.t * 0.3 + i) * 12;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY); ctx.lineTo(x + 44, VIEW.waterY);
    ctx.lineTo(x + 150, VIEW.h); ctx.lineTo(x + 60, VIEW.h);
    ctx.closePath(); ctx.fill();
  }
  // sandy bed with rocks
  ctx.fillStyle = spot.sand;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h);
  for (let x = 0; x <= VIEW.w; x += 64) {
    ctx.lineTo(x, 688 - Math.sin(x * 0.011 + s.spot * 2) * 13 - (x % 192 === 0 ? 7 : 0));
  }
  ctx.lineTo(VIEW.w, VIEW.h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(70,74,92,0.8)';
  const rocks = seeded(37 + s.spot * 3);
  for (let i = 0; i < 12; i++) {
    const x = 350 + rocks() * 900, y = 678 + rocks() * 26, r = 9 + rocks() * 20;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.55, 0, Math.PI, Math.PI * 2); ctx.fill();
  }
  // swaying weed beds
  ctx.strokeStyle = spot.plant;
  ctx.lineCap = 'round';
  const weeds = seeded(61 + s.spot * 5);
  for (let i = 0; i < 30; i++) {
    const x = 340 + weeds() * 920;
    const h = 44 + weeds() * 96;
    const sway = Math.sin(s.t * 1.3 + x * 0.02) * 9;
    ctx.lineWidth = 3.4 + weeds() * 2.6;
    ctx.globalAlpha = 0.55 + weeds() * 0.4;
    ctx.beginPath();
    ctx.moveTo(x, 700);
    ctx.quadraticCurveTo(x + sway * 0.4, 700 - h * 0.55, x + sway, 700 - h);
    ctx.stroke();
    if (weeds() > 0.72) {
      ctx.fillStyle = spot.mood === 'night' ? '#c89af0' : '#f2a0b8';
      ctx.beginPath(); ctx.arc(x + sway, 700 - h, 4.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  // bubbles
  ctx.strokeStyle = 'rgba(230,248,255,0.65)';
  ctx.lineWidth = 1.3;
  for (const b of s.bubbles) {
    ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
  }
}

export function drawFishShape(ctx, sp, x, y, len, dir, t, phase = 0, glow = false) {
  const wag = Math.sin(t * 6 + phase) * 0.16;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (glow || sp.id === 'angler' || sp.id === 'golden') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    g.addColorStop(0, sp.id === 'golden' ? 'rgba(255,214,80,0.4)' : 'rgba(140,220,255,0.3)');
    g.addColorStop(1, 'rgba(140,220,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, len * 0.85, 0, Math.PI * 2); ctx.fill();
  }
  const L = len, H = len * 0.36;
  // tail
  ctx.fillStyle = sp.fin;
  ctx.save();
  ctx.translate(-L * 0.42, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-L * 0.3, -H * 0.95, -L * 0.34, -H * 0.8);
  ctx.quadraticCurveTo(-L * 0.2, 0, -L * 0.34, H * 0.8);
  ctx.quadraticCurveTo(-L * 0.3, H * 0.95, 0, 0);
  ctx.fill();
  ctx.restore();
  // body
  const bodyGrad = ctx.createLinearGradient(0, -H, 0, H);
  bodyGrad.addColorStop(0, sp.body);
  bodyGrad.addColorStop(0.72, sp.body);
  bodyGrad.addColorStop(1, sp.belly);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-L * 0.46, 0);
  ctx.quadraticCurveTo(-L * 0.1, -H * 1.06, L * 0.3, -H * 0.62);
  ctx.quadraticCurveTo(L * 0.52, -H * 0.3, L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.52, H * 0.34, L * 0.28, H * 0.66);
  ctx.quadraticCurveTo(-L * 0.12, H * 1.02, -L * 0.46, 0);
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(60,44,30,0.34)';
    for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.3 + i * L * 0.19, -H, L * 0.07, H * 2);
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.ellipse(0, -H * 0.08, L * 0.48, H * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = 'rgba(40,50,60,0.4)';
    const rnd = seeded(sp.id.length * 131 + 7);
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.36 + rnd() * L * 0.78, -H * 0.7 + rnd() * H * 1.25, 1.8 + rnd() * 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = sp.fin;
    ctx.globalAlpha = 0.85;
    const rnd = seeded(sp.id.length * 97 + 3);
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(-L * 0.3 + rnd() * L * 0.66, -H * 0.55 + rnd() * H * 0.95, L * (0.07 + rnd() * 0.08), H * 0.34, rnd(), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  // gill curve
  ctx.strokeStyle = 'rgba(30,40,55,0.4)';
  ctx.lineWidth = Math.max(1.4, L * 0.02);
  ctx.beginPath();
  ctx.arc(L * 0.24, 0, H * 0.72, -1.1, 1.1);
  ctx.stroke();
  ctx.restore();
  // dorsal + pectoral fins
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.16, -H * 0.82);
  ctx.quadraticCurveTo(L * 0.02, -H * 1.5, L * 0.2, -H * 0.72);
  ctx.quadraticCurveTo(0, -H * 0.6, -L * 0.16, -H * 0.82);
  ctx.fill();
  ctx.save();
  ctx.translate(L * 0.14, H * 0.34);
  ctx.rotate(0.5 + Math.sin(t * 8 + phase) * 0.3);
  ctx.beginPath();
  ctx.ellipse(0, H * 0.3, L * 0.07, H * 0.42, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // eye + mouth
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.22, Math.max(3, L * 0.055), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#18222e';
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.22, Math.max(1.8, L * 0.032), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,55,0.65)';
  ctx.lineWidth = Math.max(1.3, L * 0.018);
  ctx.beginPath(); ctx.arc(L * 0.47, H * 0.1, L * 0.05, 0.4, 2.4); ctx.stroke();
  if (sp.id === 'catfish') {
    ctx.strokeStyle = 'rgba(230,230,245,0.85)';
    ctx.lineWidth = 1.8;
    for (const dy of [-0.08, 0.12]) {
      ctx.beginPath();
      ctx.moveTo(L * 0.48, H * dy);
      ctx.quadraticCurveTo(L * 0.66, H * (dy + 0.3), L * 0.78, H * (dy + 0.55));
      ctx.stroke();
    }
  }
  if (sp.id === 'angler') {
    ctx.strokeStyle = '#2c2a4a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(L * 0.3, -H * 0.7);
    ctx.quadraticCurveTo(L * 0.52, -H * 1.5, L * 0.68, -H * 1.05);
    ctx.stroke();
    const pulse = 0.75 + Math.sin(t * 4) * 0.25;
    const g2 = ctx.createRadialGradient(L * 0.68, -H * 1.05, 1, L * 0.68, -H * 1.05, 26);
    g2.addColorStop(0, `rgba(255,190,90,${0.85 * pulse})`);
    g2.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g2;
    ctx.beginPath(); ctx.arc(L * 0.68, -H * 1.05, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(L * 0.68, -H * 1.05, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawPierAndAngler(ctx, s, spot) {
  // pier deck + posts
  ctx.fillStyle = '#7a5a3e';
  ctx.fillRect(0, VIEW.pierY, 330, 14);
  ctx.fillStyle = '#8f6c48';
  for (let x = 4; x < 330; x += 34) ctx.fillRect(x, VIEW.pierY, 30, 5);
  ctx.fillStyle = '#5e4430';
  [26, 118, 214, 306].forEach((x) => ctx.fillRect(x, VIEW.pierY + 12, 13, 128));
  ctx.strokeStyle = 'rgba(50,36,24,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(30, VIEW.pierY + 96); ctx.lineTo(318, VIEW.pierY + 34); ctx.stroke();
  // crates, bucket, coiled rope
  ctx.fillStyle = '#a67c52';
  ctx.fillRect(52, VIEW.pierY - 34, 40, 34);
  ctx.strokeStyle = '#7a5a3e'; ctx.lineWidth = 3;
  ctx.strokeRect(52, VIEW.pierY - 34, 40, 34);
  ctx.beginPath(); ctx.moveTo(52, VIEW.pierY - 34); ctx.lineTo(92, VIEW.pierY); ctx.stroke();
  ctx.fillStyle = '#c8544c';
  ctx.beginPath();
  ctx.moveTo(150, VIEW.pierY - 26); ctx.lineTo(182, VIEW.pierY - 26);
  ctx.lineTo(178, VIEW.pierY); ctx.lineTo(154, VIEW.pierY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7fc4de';
  ctx.beginPath(); ctx.ellipse(166, VIEW.pierY - 26, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8c49a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(122, VIEW.pierY - 4, 17, 6, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(122, VIEW.pierY - 8, 12, 4.4, 0, 0, Math.PI * 2); ctx.stroke();
  // lantern post
  const lx = 108;
  ctx.fillStyle = '#3c4454';
  ctx.fillRect(lx - 3, VIEW.pierY - 104, 6, 104);
  ctx.fillRect(lx - 3, VIEW.pierY - 104, 34, 6);
  const sway = Math.sin(s.t * 1.6) * 3;
  const lampX = lx + 30 + sway, lampY = VIEW.pierY - 82;
  ctx.strokeStyle = '#3c4454'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(lx + 30, VIEW.pierY - 98); ctx.lineTo(lampX, lampY - 12); ctx.stroke();
  if (spot.mood !== 'day') {
    const g = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY, 86);
    g.addColorStop(0, 'rgba(255,205,110,0.55)');
    g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lampX, lampY, 86, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#2c3244';
  roundRect(ctx, lampX - 11, lampY - 14, 22, 28, 5); ctx.fill();
  ctx.fillStyle = spot.mood === 'day' ? '#cfe0ea' : '#ffd98a';
  roundRect(ctx, lampX - 7, lampY - 10, 14, 20, 4); ctx.fill();

  // angler
  const ax = 232, feet = VIEW.pierY;
  const lean = s.phase === 'reeling' ? -7 - (s.hooked ? s.hooked.tension * 7 : 0) : s.charging ? -s.power * 6 : 0;
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, feet - 46); ctx.lineTo(ax - 13, feet - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 6, feet - 46); ctx.lineTo(ax + 17, feet - 4); ctx.stroke();
  ctx.fillStyle = '#26303e';
  ctx.fillRect(ax - 24, feet - 9, 22, 9);
  ctx.fillRect(ax + 8, feet - 9, 22, 9);
  // jacket
  ctx.fillStyle = '#e8763c';
  ctx.beginPath();
  ctx.moveTo(ax - 17, feet - 44);
  ctx.quadraticCurveTo(ax - 20 + lean, feet - 92, ax - 6 + lean, feet - 104);
  ctx.lineTo(ax + 15 + lean, feet - 104);
  ctx.quadraticCurveTo(ax + 22 + lean, feet - 74, ax + 17, feet - 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c85a2c';
  ctx.fillRect(ax - 17, feet - 52, 34, 8);
  ctx.fillStyle = '#f2c94c';
  ctx.fillRect(ax + 2 + lean, feet - 104, 5, 58);
  // head, hat, scarf
  const hx = ax + 5 + lean, hy = feet - 122;
  ctx.fillStyle = '#f2c49a';
  ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.arc(hx - 3, hy - 4, 14, Math.PI * 0.95, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#2e7a6e';
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 12, 24, 6.5, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 1, hy - 13, 14, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#18222e';
  ctx.beginPath(); ctx.arc(hx + 8, hy + 1, 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b87a52'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hx + 9, hy + 6, 5, 0.3, 1.9); ctx.stroke();
  ctx.fillStyle = '#3c8ab8';
  roundRect(ctx, hx - 13, hy + 12, 28, 10, 5); ctx.fill();
  ctx.fillRect(hx - 15, hy + 16, 9, 24);
  // arms to the rod handle
  ctx.strokeStyle = '#e8763c'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(ax + 12 + lean, feet - 96); ctx.lineTo(258, 258); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8 + lean, feet - 88); ctx.lineTo(246, 270); ctx.stroke();
  ctx.fillStyle = '#f2c49a';
  ctx.beginPath(); ctx.arc(260, 257, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(247, 271, 6, 0, Math.PI * 2); ctx.fill();
  // rod: handle, reel, curved blank
  const tip = rodTip(s);
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(238, 278); ctx.lineTo(266, 250); ctx.stroke();
  ctx.fillStyle = '#c8ccd4';
  ctx.beginPath(); ctx.arc(252, 272, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6274';
  ctx.beginPath(); ctx.arc(252, 272, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2c4a5e'; ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(262, 252);
  const midX = (262 + tip.x) / 2, midY = (252 + tip.y) / 2 - (s.phase === 'reeling' ? 16 : 6);
  ctx.quadraticCurveTo(midX, midY, tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = '#e8eef4';
  [0.35, 0.62, 0.86].forEach((k) => {
    const x = (1 - k) * (1 - k) * 262 + 2 * (1 - k) * k * midX + k * k * tip.x;
    const y = (1 - k) * (1 - k) * 252 + 2 * (1 - k) * k * midY + k * k * tip.y;
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  });
  return tip;
}

function drawLineAndLure(ctx, s, tip) {
  const bait = baitById(s.baitSel);
  let lx, ly;
  if (s.phase === 'ready' || s.phase === 'caught') {
    lx = tip.x + Math.sin(s.t * 2.1) * 5;
    ly = tip.y + 58 + Math.sin(s.t * 2.8) * 4;
  } else if (s.phase === 'reeling' && s.hooked) {
    lx = s.hooked.fish.x + 26 * s.hooked.fish.dir;
    ly = s.hooked.fish.y - 6;
  } else {
    lx = s.lure.x;
    ly = s.phase === 'waiting' || s.phase === 'bite'
      ? VIEW.waterY + 4 + s.lure.dip * 13
      : s.lure.y;
  }
  ctx.strokeStyle = 'rgba(240,248,255,0.85)';
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = s.phase === 'reeling' ? 6 : 34;
  ctx.quadraticCurveTo((tip.x + lx) / 2, (tip.y + ly) / 2 + sag, lx, ly);
  ctx.stroke();
  if (s.charging) {
    // dotted cast preview
    const speed = 300 + s.power * 520;
    let px = tip.x, py = tip.y;
    let vx = Math.cos(s.aim) * speed, vy = Math.sin(s.aim) * speed;
    ctx.fillStyle = 'rgba(255,226,120,0.95)';
    ctx.strokeStyle = 'rgba(90,60,10,0.65)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 42; i++) {
      const dt = 0.055;
      vy += 900 * dt; vx += s.wind * 26 * dt;
      px += vx * dt; py += vy * dt;
      if (py > VIEW.waterY) break;
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(px, py, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    ctx.strokeStyle = 'rgba(255,240,190,0.85)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(px, VIEW.waterY + 5, 20, 6, 0, 0, Math.PI * 2); ctx.stroke();
  }
  if (s.phase === 'waiting' || s.phase === 'bite') {
    // sunken lure on its leader
    const lureY = VIEW.waterY + 26 + s.lure.depth * 300;
    ctx.strokeStyle = 'rgba(240,248,255,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(lx, ly + 6); ctx.lineTo(lx + Math.sin(s.t * 2) * 6, lureY); ctx.stroke();
    const lureX = lx + Math.sin(s.t * 2) * 6;
    if (s.baitSel === 'glow') {
      const g = ctx.createRadialGradient(lureX, lureY, 2, lureX, lureY, 44);
      g.addColorStop(0, 'rgba(126,240,224,0.65)');
      g.addColorStop(1, 'rgba(126,240,224,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(lureX, lureY, 44, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.ellipse(lureX, lureY, 11, 5.5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8dee6'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(lureX + 8, lureY + 6, 6, 0.4, 2.6); ctx.stroke();
    // depth marker
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '600 13px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${(s.lure.depth * 9 + 0.6).toFixed(1)} m`, lureX + 18, lureY + 4);
  }
  // bobber
  if (s.phase !== 'reeling') {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(s.t * 3) * 0.14);
    ctx.fillStyle = '#f6f2e8';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e84c3c';
    ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillRect(-1.6, -19, 3.2, 11);
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.arc(0, -20, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  if (s.phase === 'bite') {
    const bounce = Math.abs(Math.sin(s.t * 14)) * 10;
    ctx.fillStyle = '#ffd23c';
    ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 5;
    ctx.font = '900 54px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.strokeText('!', lx, ly - 34 - bounce);
    ctx.fillText('!', lx, ly - 34 - bounce);
  }
}

function drawSurface(ctx, s, spot) {
  ctx.strokeStyle = spot.mood === 'night' ? 'rgba(190,215,255,0.75)' : 'rgba(255,252,240,0.85)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.w; x += 16) {
    const y = VIEW.waterY + Math.sin(x * 0.035 + s.t * 2.6) * 2.6;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1.8;
  for (const r of s.ripples) {
    ctx.globalAlpha = Math.max(0, r.life / r.max) * 0.8;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // reeds at the water's edge
  ctx.strokeStyle = spot.plant;
  ctx.lineCap = 'round';
  const rnd = seeded(19 + s.spot);
  for (let i = 0; i < 22; i++) {
    const x = 338 + rnd() * 70 + (i > 15 ? 820 + rnd() * 60 : 0);
    const h = 42 + rnd() * 58;
    const sway = Math.sin(s.t * 1.8 + x) * 5;
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(x, VIEW.waterY + 16);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW.waterY - h * 0.5, x + sway, VIEW.waterY - h);
    ctx.stroke();
    if (rnd() > 0.6) {
      ctx.fillStyle = '#8a5a34';
      ctx.beginPath(); ctx.ellipse(x + sway, VIEW.waterY - h - 7, 4.4, 11, sway * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawWeather(ctx, s) {
  const w = s.weather;
  if (w === 2) { // drizzle
    ctx.strokeStyle = 'rgba(200,228,255,0.5)';
    ctx.lineWidth = 1.6;
    const rnd = seeded(123);
    ctx.beginPath();
    for (let i = 0; i < 110; i++) {
      const x = (rnd() * 1400 + s.t * 130) % 1320 - 20;
      const y = (rnd() * 720 + s.t * 430) % 720;
      ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 15);
    }
    ctx.stroke();
  } else if (w === 3) { // mist bands
    ctx.fillStyle = 'rgba(235,242,248,0.10)';
    for (let i = 0; i < 4; i++) {
      const y = 250 + i * 44 + Math.sin(s.t * 0.4 + i * 2) * 7;
      ctx.beginPath(); ctx.ellipse(640 + Math.sin(s.t * 0.22 + i) * 60, y, 720, 21, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (w === 1) { // breeze streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const x = ((i * 263 + s.t * (90 + s.wind * 60)) % 1400) - 60;
      const y = 90 + i * 38;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 42, y - 7, x + 88, y);
      ctx.stroke();
    }
  }
  if (SPOTS[s.spot].mood === 'night') {
    ctx.fillStyle = 'rgba(255,232,150,0.9)';
    const rnd = seeded(41);
    for (let i = 0; i < 22; i++) {
      const x = 120 + rnd() * 1080 + Math.sin(s.t * 0.9 + i * 2.7) * 26;
      const y = 190 + rnd() * 150 + Math.cos(s.t * 1.2 + i) * 14;
      ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(s.t * 1.7 + i * 1.9));
      ctx.beginPath(); ctx.arc(x, y, 2.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawScene(ctx, s) {
  const spot = SPOTS[s.spot];
  drawSky(ctx, s, spot);
  drawHills(ctx, s, spot);
  drawWaterBody(ctx, s, spot);
  const sorted = [...s.fish].sort((a, b) => a.y - b.y);
  for (const f of sorted) {
    const len = 62 * f.size * (0.75 + Math.sqrt(f.sp.kg[1]) * 0.3);
    ctx.save();
    if (f.mood !== 'hooked') ctx.globalAlpha = 0.92;
    drawFishShape(ctx, f.sp, f.x, f.y, len, f.dir, s.t, f.phase);
    ctx.restore();
    if (f.mood === 'curious' && s.phase === 'waiting') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '700 17px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', f.x, f.y - len * 0.42 - 8 + Math.sin(s.t * 5) * 3);
    }
  }
  drawSurface(ctx, s, spot);
  const tip = drawPierAndAngler(ctx, s, spot);
  drawLineAndLure(ctx, s, tip);
  for (const p of s.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawWeather(ctx, s);
  const v = ctx.createRadialGradient(640, 350, 420, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(6,12,24,0.3)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
