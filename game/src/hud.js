// Lantern Cove HUD: top bar, spot tabs, bait tray, meters, cards, overlays.
// Click regions are exported so the input layer and the painter agree.

import { VIEW, SPOTS, SPECIES, BAITS, QUESTS, ROD_LEVELS, WEATHERS } from './world.js';
import { roundRect, drawFishShape } from './render.js';
import { questProgress } from './state.js';
import { isMuted } from './audio.js';

const INK = '#f4ecd8';
const GOLD = '#f2c94c';
const PANEL = 'rgba(13,26,44,0.82)';
const PANEL_EDGE = 'rgba(242,201,76,0.45)';

export function spotTabRect(i) { return { x: 16 + i * 196, y: 66, w: 186, h: 46 }; }
export function baitRect(i) { return { x: 16 + i * 118, y: 632, w: 110, h: 74 }; }
export function buyRect() { return { x: 496, y: 632, w: 104, h: 74 }; }
export function rodRect() { return { x: 608, y: 632, w: 150, h: 74 }; }

export function hudRegions(s) {
  const regions = [];
  SPOTS.forEach((_, i) => regions.push({ ...spotTabRect(i), action: 'spot', value: i }));
  BAITS.forEach((b, i) => regions.push({ ...baitRect(i), action: 'bait', value: b.id }));
  regions.push({ ...buyRect(), action: 'buy' });
  regions.push({ ...rodRect(), action: 'rod' });
  if (s.phase === 'caught') regions.push({ x: 390, y: 150, w: 500, h: 420, action: 'dismiss' });
  return regions;
}

function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  roundRect(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function text(ctx, str, x, y, size = 16, color = INK, align = 'left', weight = 600) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function coinIcon(ctx, x, y) {
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'c', x, y + 1, 12, '#7a5a10', 'center', 900);
}

function clockLabel(s) {
  const h = Math.floor(s.clockMin / 60) % 24;
  const m = Math.floor(s.clockMin % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function drawTopBar(ctx, s) {
  ctx.fillStyle = 'rgba(10,20,36,0.88)';
  ctx.fillRect(0, 0, VIEW.w, 56);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 56, VIEW.w, 2.5);
  text(ctx, '🏮 LANTERN COVE', 20, 29, 24, GOLD, 'left', 900);
  text(ctx, SPOTS[s.spot].name, 300, 29, 19, INK, 'left', 700);
  coinIcon(ctx, 560, 28);
  text(ctx, `${s.coins}`, 578, 29, 21, GOLD, 'left', 900);
  text(ctx, `🕐 ${clockLabel(s)}`, 680, 29, 18, INK);
  const w = WEATHERS[s.weather];
  const arrow = s.wind > 0.25 ? '→' : s.wind < -0.25 ? '←' : '·';
  text(ctx, `${w.label}  wind ${arrow}`, 792, 29, 18, '#bfe0f2');
  text(ctx, `🧺 ${s.catches} fish · ${s.kilos.toFixed(1)} kg`, 972, 29, 18, INK);
  text(ctx, isMuted() ? 'M sound off' : 'H help · J journal', 1262, 29, 15, '#9fb8cc', 'right');
}

function drawSpotTabs(ctx, s) {
  SPOTS.forEach((spot, i) => {
    const r = spotTabRect(i);
    const active = s.spot === i;
    ctx.fillStyle = active ? 'rgba(242,201,76,0.92)' : PANEL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = active ? '#fff0b0' : PANEL_EDGE;
    ctx.lineWidth = active ? 2.4 : 1.4;
    ctx.stroke();
    const ink = active ? '#3a2c10' : INK;
    text(ctx, spot.name, r.x + 14, r.y + 16, 16.5, ink, 'left', 900);
    const sub = s.unlocked[i] ? spot.tag : `🔒 unlock ${spot.unlock} coins`;
    text(ctx, sub, r.x + 14, r.y + 35, 12.5, active ? '#6a5518' : '#a8c4da', 'left', 600);
  });
}

function drawQuest(ctx, s) {
  const q = QUESTS.find((item) => !s.questsDone[item.id]);
  panel(ctx, 980, 66, 284, 74);
  text(ctx, '★ NEXT QUEST', 998, 86, 14, GOLD, 'left', 900);
  if (!q) {
    text(ctx, 'Every quest complete. Legend!', 998, 114, 16, INK);
    return;
  }
  text(ctx, q.text, 998, 110, 16.5, INK, 'left', 700);
  const p = Math.min(questProgress(s, q), q.goal);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, 998, 124, 180, 9, 5); ctx.fill();
  ctx.fillStyle = GOLD;
  roundRect(ctx, 998, 124, 180 * (p / q.goal), 9, 5); ctx.fill();
  text(ctx, `${p}/${q.goal} · +${q.reward}c`, 1248, 129, 14, GOLD, 'right', 900);
}

function drawBaitTray(ctx, s) {
  BAITS.forEach((b, i) => {
    const r = baitRect(i);
    const active = s.baitSel === b.id;
    ctx.fillStyle = active ? 'rgba(46,90,110,0.94)' : PANEL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.strokeStyle = active ? GOLD : PANEL_EDGE;
    ctx.lineWidth = active ? 2.6 : 1.4;
    ctx.stroke();
    ctx.fillStyle = b.color;
    ctx.beginPath(); ctx.ellipse(r.x + 24, r.y + 24, 13, 7, 0.5, 0, Math.PI * 2); ctx.fill();
    if (b.id === 'glow') {
      ctx.strokeStyle = 'rgba(126,240,224,0.7)';
      ctx.beginPath(); ctx.arc(r.x + 24, r.y + 24, 17, 0, Math.PI * 2); ctx.stroke();
    }
    text(ctx, `${i + 1}`, r.x + r.w - 14, r.y + 16, 14, '#9fb8cc', 'center', 900);
    text(ctx, b.name.replace('Garden ', '').replace('Pink ', ''), r.x + 12, r.y + 47, 15, INK, 'left', 800);
    const count = s.baitCounts[b.id] || 0;
    text(ctx, count > 0 ? `× ${count} in box` : 'empty — buy!', r.x + 12, r.y + 65, 13, count > 0 ? '#a8d8b8' : '#f2a08a');
  });
  const buy = buyRect();
  panel(ctx, buy.x, buy.y, buy.w, buy.h, 12);
  const sel = BAITS.find((b) => b.id === s.baitSel);
  text(ctx, 'BUY BAIT', buy.x + buy.w / 2, buy.y + 24, 16, GOLD, 'center', 900);
  text(ctx, `B · ${sel.cost} coins`, buy.x + buy.w / 2, buy.y + 48, 14.5, INK, 'center');
  const rod = rodRect();
  panel(ctx, rod.x, rod.y, rod.w, rod.h, 12);
  text(ctx, `🎣 ${ROD_LEVELS[s.rodLevel].name}`, rod.x + rod.w / 2, rod.y + 24, 15.5, INK, 'center', 800);
  const next = ROD_LEVELS[s.rodLevel + 1];
  text(ctx, next ? `U · upgrade ${next.cost}c` : 'finest rod owned', rod.x + rod.w / 2, rod.y + 48, 14, GOLD, 'center');
}

function meter(ctx, x, y, w, frac, zones, label, valueText) {
  text(ctx, label, x, y - 16, 15, INK, 'left', 900);
  if (valueText) text(ctx, valueText, x + w, y - 16, 15, GOLD, 'right', 900);
  ctx.fillStyle = 'rgba(10,20,36,0.85)';
  roundRect(ctx, x - 3, y - 3, w + 6, 24, 9); ctx.fill();
  for (const [from, to, color] of zones) {
    ctx.fillStyle = color;
    const zx = x + from * w, zw = (to - from) * w;
    roundRect(ctx, zx, y, Math.max(zw, 4), 18, 6); ctx.fill();
  }
  const mx = x + Math.max(0, Math.min(1, frac)) * w;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#22304a'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mx, y - 7); ctx.lineTo(mx + 8, y + 9); ctx.lineTo(mx, y + 25); ctx.lineTo(mx - 8, y + 9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
}

function drawMeters(ctx, s) {
  if (s.charging) {
    meter(ctx, 440, 566, 400, s.power,
      [[0, 0.45, '#5ab87a'], [0.45, 0.8, '#f2c94c'], [0.8, 1, '#e85a3c']],
      'CAST POWER', `${Math.round(s.power * 100)}%`);
  }
  if (s.phase === 'reeling' && s.hooked) {
    const h = s.hooked;
    meter(ctx, 390, 540, 500, h.tension / 1.1,
      [[0, 0.12, '#7ab5d8'], [0.12, 0.62, '#5ab87a'], [0.62, 0.86, '#f2c94c'], [0.86, 1, '#e85a3c']],
      h.running ? '⚠ IT RUNS — EASE OFF!' : 'LINE TENSION — hold to reel',
      `${Math.max(0, Math.round(h.distance / 14))} m out`);
    meter(ctx, 440, 592, 400, Math.max(0, Math.min(1, h.stamina / 1.4)),
      [[0, 1, '#e88ab8']], 'FISH STAMINA', h.stamina < 0.25 ? 'tiring!' : '');
  }
  if (s.phase === 'waiting') {
    meter(ctx, 490, 574, 300, s.lure.depth,
      [[0, 0.33, '#7ec8e3'], [0.33, 0.7, '#3c8ab8'], [0.7, 1, '#1c4a7a']],
      'LURE DEPTH (W/S)', `${(s.lure.depth * 9 + 0.6).toFixed(1)} m`);
  }
}

function promptFor(s) {
  if (s.paused) return 'Paused — press P to keep fishing';
  switch (s.phase) {
    case 'ready': return s.charging
      ? 'Release to cast!  ←/→ aims'
      : 'Hold SPACE to charge · ←/→ aim · 1–4 bait';
    case 'flying': return 'Away it flies…';
    case 'waiting': return 'Wait for the bobber… SPACE only on the !';
    case 'bite': return 'NOW! Press SPACE to set the hook!';
    case 'reeling': return 'Hold to reel · release on runs · A/D lean';
    case 'caught': return 'Press SPACE to cast again';
    default: return '';
  }
}

function drawPromptAndToast(ctx, s) {
  const prompt = promptFor(s);
  ctx.font = '700 19px Georgia, serif';
  const w = ctx.measureText(prompt).width + 44;
  ctx.fillStyle = s.phase === 'bite' ? 'rgba(150,90,10,0.92)' : 'rgba(10,20,36,0.8)';
  roundRect(ctx, 1264 - w, 664, w, 40, 20);
  ctx.fill();
  if (s.phase === 'bite') { ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.stroke(); }
  text(ctx, prompt, 1264 - w / 2, 685, 19, s.phase === 'bite' ? '#fff3c0' : INK, 'center', 700);
  if (s.toast && s.t < s.toast.until) {
    ctx.font = '700 18px Georgia, serif';
    const tw = ctx.measureText(s.toast.text).width + 40;
    ctx.fillStyle = 'rgba(20,44,66,0.9)';
    roundRect(ctx, 640 - tw / 2, 126, tw, 38, 19);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE; ctx.lineWidth = 1.4; ctx.stroke();
    text(ctx, s.toast.text, 640, 146, 18, '#ffe9a8', 'center', 700);
  }
  if (s.banner && s.t < s.banner.until) {
    ctx.font = '900 22px Georgia, serif';
    const bw = ctx.measureText(s.banner.text).width + 52;
    ctx.fillStyle = 'rgba(122,84,16,0.94)';
    roundRect(ctx, 640 - bw / 2, 176, bw, 46, 14);
    ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.2; ctx.stroke();
    text(ctx, `★ ${s.banner.text}`, 640, 200, 22, '#fff3c0', 'center', 900);
  }
}

function stars(rarity) { return '★'.repeat(rarity) + '☆'.repeat(4 - rarity); }

function drawCatchCard(ctx, s) {
  const c = s.caughtCard;
  if (!c) return;
  ctx.fillStyle = 'rgba(6,12,24,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 390, 140, 500, 440, 20);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6;
  roundRect(ctx, 390, 140, 500, 440, 20); ctx.stroke();
  text(ctx, c.isNew ? '✦ NEW SPECIES! ✦' : 'CAUGHT!', 640, 176, 26, GOLD, 'center', 900);
  const bob = Math.sin(s.t * 3) * 5;
  drawFishShape(ctx, c.sp, 640, 288 + bob, 238, 1, s.t, 0, c.sp.rarity >= 3);
  text(ctx, c.sp.name, 640, 372, 32, INK, 'center', 900);
  text(ctx, stars(c.sp.rarity), 640, 404, 24, GOLD, 'center', 900);
  text(ctx, `${c.kg.toFixed(2)} kg   ·   ${c.cm} cm`, 640, 440, 22, '#bfe0f2', 'center', 700);
  coinIcon(ctx, 576, 482);
  text(ctx, `sold for ${c.value} coins`, 596, 483, 21, GOLD, 'left', 900);
  const kinds = Object.keys(s.journal).length;
  text(ctx, `Journal: ${kinds}/${SPECIES.length} species · best ${s.bestKg.toFixed(2)} kg`, 640, 522, 16.5, '#a8c4da', 'center');
  text(ctx, 'SPACE — cast again', 640, 552, 17, INK, 'center', 800);
}

function drawJournal(ctx, s) {
  ctx.fillStyle = 'rgba(6,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 190, 92, 900, 540, 20);
  text(ctx, '📖 Fish Journal', 640, 132, 30, GOLD, 'center', 900);
  SPECIES.forEach((sp, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 230 + col * 216, y = 176 + row * 142;
    const count = s.journal[sp.id] || 0;
    ctx.fillStyle = count ? 'rgba(46,90,110,0.7)' : 'rgba(30,40,58,0.7)';
    roundRect(ctx, x, y, 198, 128, 12); ctx.fill();
    ctx.save();
    if (!count) ctx.globalAlpha = 0.28;
    drawFishShape(ctx, sp, x + 99, y + 44, 118, 1, s.t, i);
    ctx.restore();
    text(ctx, count ? sp.name : '???', x + 99, y + 88, 15.5, INK, 'center', 800);
    text(ctx, count ? `${stars(sp.rarity)}  × ${count}` : `${SPOTS[sp.spot].name}`, x + 99, y + 110, 13.5, count ? GOLD : '#8aa4ba', 'center');
  });
  text(ctx, 'J — back to the water', 640, 606, 16, '#a8c4da', 'center');
}

function drawHelp(ctx, s) {
  ctx.fillStyle = 'rgba(6,12,24,0.72)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  panel(ctx, 340, 104, 600, 512, 20);
  text(ctx, 'How to fish Lantern Cove', 640, 146, 29, GOLD, 'center', 900);
  const lines = [
    ['Hold SPACE / mouse', 'charge the cast, release to throw'],
    ['← →  or  mouse move', 'aim the rod (mind the wind)'],
    ['W / S', 'raise or sink the lure while waiting'],
    ['SPACE on the !', 'set the hook in the bite window'],
    ['Hold / release SPACE', 'reel in, but ease off when it runs'],
    ['A / D', 'lean the rod to soften tension spikes'],
    ['1–4 · B', 'choose bait · buy more of it'],
    ['Q / E or tabs', 'move spots (unlock richer water)'],
    ['U', 'upgrade your rod: line + reel speed'],
    ['J · P · M', 'journal · pause · mute'],
    ['', ''],
    ['Tip', 'match bait + depth to the fish below;'],
    ['', 'drizzle makes everything hungrier.'],
  ];
  lines.forEach(([a, b], i) => {
    text(ctx, a, 396, 196 + i * 31, 17.5, GOLD, 'left', 800);
    text(ctx, b, 616, 196 + i * 31, 17.5, INK, 'left', 600);
  });
  text(ctx, 'H — back to the water', 640, 592, 16, '#a8c4da', 'center');
}

export function drawHud(ctx, s) {
  drawTopBar(ctx, s);
  drawSpotTabs(ctx, s);
  drawQuest(ctx, s);
  drawBaitTray(ctx, s);
  drawMeters(ctx, s);
  drawPromptAndToast(ctx, s);
  if (s.phase === 'caught') drawCatchCard(ctx, s);
  if (s.showJournal) drawJournal(ctx, s);
  if (s.showHelp) drawHelp(ctx, s);
  if (s.paused && !s.showHelp && !s.showJournal) {
    ctx.fillStyle = 'rgba(6,12,24,0.5)';
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    text(ctx, '⏸ Paused', 640, 340, 44, INK, 'center', 900);
    text(ctx, 'P to resume', 640, 392, 20, '#bfe0f2', 'center');
  }
}
