// Lantern Cove simulation: casting, waiting, the bite, and the reel fight.
// Pure state transitions — the painter only reads what this module decides.

import { VIEW, SPOTS, SPECIES, BAITS, QUESTS, ROD_LEVELS, WEATHERS, speciesForSpot, baitById } from './world.js';
import { sfx } from './audio.js';

const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createState() {
  const s = {
    t: 0, phase: 'ready', paused: false, showHelp: false, showJournal: false, shot: null,
    spot: 0, unlocked: [true, false, false], coins: 60, rodLevel: 0,
    baitSel: 'worm', baitCounts: { worm: 8, cricket: 4, shrimp: 2, glow: 1 },
    clockMin: 6 * 60 + 10, weather: 0, weatherTimer: 50, wind: 0.3,
    aim: -0.72, power: 0, charging: false, chargeDir: 1,
    lure: { x: 0, y: 0, vx: 0, vy: 0, depth: 0.38, dip: 0 },
    fish: [], particles: [], ripples: [], bubbles: [],
    biteTimer: 0, nibbleTimer: 0, biteWindow: 0, suitor: null,
    hooked: null, caughtCard: null, toast: null, banner: null,
    casts: 0, catches: 0, kilos: 0, journal: {}, questsDone: {}, bestKg: 0,
    reelHeld: false, lean: 0, clickTimer: 0,
  };
  spawnFish(s);
  say(s, 'Hold SPACE or mouse to charge your cast', 4);
  return s;
}

export function say(s, text, seconds = 2.6) {
  s.toast = { text, until: s.t + seconds };
}

export function rodTip(s) {
  const bend = s.phase === 'reeling' ? 0.34 + (s.hooked ? s.hooked.tension * 0.3 : 0)
    : s.charging ? s.power * 0.22 : s.phase === 'flying' ? -0.18 : 0.05;
  const ang = s.aim + bend + s.lean * 0.08;
  return { x: 262 + Math.cos(ang) * 168, y: 252 + Math.sin(ang) * 168, ang };
}

function pickSpecies(s) {
  const pool = speciesForSpot(s.spot);
  let total = 0;
  const weights = pool.map((sp) => {
    const w = sp.id === 'golden' ? 0.012 : 1 / (sp.rarity * sp.rarity);
    total += w;
    return w;
  });
  let roll = Math.random() * total;
  for (let i = 0; i < pool.length; i++) { roll -= weights[i]; if (roll <= 0) return pool[i]; }
  return pool[0];
}

export function spawnFish(s) {
  s.fish = [];
  for (let i = 0; i < 15; i++) {
    const sp = pickSpecies(s);
    s.fish.push({
      sp, x: rand(330, 1240), y: VIEW.waterY + 40 + sp.depth * 300 + rand(-26, 26),
      dir: Math.random() < 0.5 ? -1 : 1, speed: rand(14, 34) * (1.15 - sp.rarity * 0.1),
      size: rand(0.75, 1.25) * (0.7 + Math.sqrt(sp.kg[1]) * 0.34),
      phase: rand(0, Math.PI * 2), mood: 'swim', timer: rand(1, 4),
    });
  }
}

export function switchSpot(s, index) {
  if (s.phase !== 'ready' && s.phase !== 'caught') { say(s, 'Reel in before you move spots'); return; }
  if (!s.unlocked[index]) {
    const cost = SPOTS[index].unlock;
    if (s.coins >= cost) {
      s.coins -= cost; s.unlocked[index] = true; sfx.coin();
      say(s, `${SPOTS[index].name} unlocked for ${cost} coins`, 3.4);
    } else { say(s, `${SPOTS[index].name} needs ${cost} coins to unlock`); return; }
  }
  s.spot = index;
  s.phase = 'ready'; s.caughtCard = null; s.hooked = null;
  spawnFish(s);
  say(s, `${SPOTS[index].name} — ${SPOTS[index].tag}`, 3);
}

export function selectBait(s, id) {
  s.baitSel = id;
  const b = baitById(id);
  say(s, `${b.name} tied on — ${b.note}`, 2.2);
}

export function buyBait(s) {
  const b = baitById(s.baitSel);
  if (s.coins < b.cost) { say(s, `Not enough coins for ${b.name} (${b.cost})`); return; }
  s.coins -= b.cost;
  s.baitCounts[b.id] += b.id === 'glow' ? 1 : 3;
  sfx.coin();
  say(s, `Bought ${b.name} ×${b.id === 'glow' ? 1 : 3}`, 2.2);
}

export function upgradeRod(s) {
  const next = ROD_LEVELS[s.rodLevel + 1];
  if (!next) { say(s, 'Your Moonwood Rod is already the finest there is'); return; }
  if (s.coins < next.cost) { say(s, `${next.name} costs ${next.cost} coins`); return; }
  s.coins -= next.cost;
  s.rodLevel += 1;
  sfx.quest();
  say(s, `Upgraded to the ${next.name}: stronger line, faster reel`, 3.4);
}

export function startCharge(s) {
  if (s.phase === 'caught') { dismissCard(s); return; }
  if (s.phase !== 'ready' || s.paused) return;
  if ((s.baitCounts[s.baitSel] || 0) <= 0) {
    say(s, `Out of ${baitById(s.baitSel).name} — press B to buy more`);
    return;
  }
  s.charging = true; s.power = 0.08; s.chargeDir = 1;
}

export function releaseCast(s) {
  if (!s.charging) return;
  s.charging = false;
  s.baitCounts[s.baitSel] -= 1;
  s.casts += 1;
  const tip = rodTip(s);
  const speed = 300 + s.power * 520;
  s.lure = {
    x: tip.x, y: tip.y, depth: 0.38, dip: 0,
    vx: Math.cos(s.aim) * speed, vy: Math.sin(s.aim) * speed,
  };
  s.phase = 'flying';
  sfx.cast();
}

export function hookAttempt(s) {
  if (s.phase === 'bite' && s.suitor) {
    const f = s.suitor;
    f.mood = 'hooked';
    const kg = rand(f.sp.kg[0], f.sp.kg[1]) * (0.8 + f.size * 0.25);
    s.hooked = {
      fish: f, kg, stamina: 0.55 + kg * f.sp.fight * 0.32,
      distance: Math.max(120, f.x - 300), tension: 0.42,
      runTimer: rand(0.8, 1.6), running: false, slackTimer: 0,
    };
    s.phase = 'reeling';
    splash(s, f.x, VIEW.waterY, 26, '#dff4ff');
    sfx.hook();
    say(s, `Hooked! Hold to reel — keep tension in the green`, 3);
  } else if (s.phase === 'waiting') {
    say(s, 'Too soon — wait for the big dip and the !', 2);
    s.biteTimer += 1.6;
    if (s.suitor) { s.suitor.mood = 'flee'; s.suitor.timer = 1.2; s.suitor = null; }
  }
}

export function dismissCard(s) {
  s.caughtCard = null;
  if (s.phase === 'caught') s.phase = 'ready';
}

function splash(s, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    s.particles.push({
      x, y, vx: rand(-90, 90), vy: rand(-190, -40), life: rand(0.35, 0.8),
      max: 0.8, size: rand(1.6, 4.2), color, gravity: 620,
    });
  }
  s.ripples.push({ x, y: y + 4, r: 6, life: 1.4, max: 1.4 });
}

export function burst(s, x, y, n, color) { splash(s, x, y, n, color); }

function landLure(s) {
  s.phase = 'waiting';
  s.lure.y = VIEW.waterY + 6;
  splash(s, s.lure.x, VIEW.waterY, 18, '#cfeeff');
  sfx.plop();
  const bait = s.baitSel;
  let best = null, bestScore = -1;
  for (const f of s.fish) {
    const depthMatch = 1 - Math.abs(f.sp.depth - s.lure.depth);
    const baitMatch = f.sp.baits.includes(bait) ? 1 : 0.35;
    const dist = Math.abs(f.x - s.lure.x);
    const score = depthMatch * baitMatch * 900 / (140 + dist) * (1.3 - f.sp.rarity * 0.18);
    if (score > bestScore) { bestScore = score; best = f; }
  }
  s.suitor = best;
  if (best) best.mood = 'curious';
  const weather = WEATHERS[s.weather];
  s.biteTimer = rand(3.4, 6.8) / (weather.bite * (0.55 + Math.min(bestScore, 0.9)));
  s.nibbleTimer = rand(1.2, 2.2);
  say(s, 'Bobber down. W/S sets lure depth — watch for nibbles', 2.8);
}

function landFish(s) {
  const h = s.hooked;
  const sp = h.fish.sp;
  const cm = Math.round(14 + Math.cbrt(h.kg) * 26 + rand(-2, 3));
  const value = Math.round(sp.value * (0.65 + h.kg / sp.kg[1] * 0.7));
  const isNew = !s.journal[sp.id];
  s.journal[sp.id] = (s.journal[sp.id] || 0) + 1;
  s.catches += 1;
  s.kilos += h.kg;
  s.bestKg = Math.max(s.bestKg, h.kg);
  s.coins += value;
  s.caughtCard = { sp, kg: h.kg, cm, value, isNew };
  s.fish = s.fish.filter((f) => f !== h.fish);
  const fresh = pickSpecies(s);
  s.fish.push({ sp: fresh, x: rand(700, 1240), y: VIEW.waterY + 40 + fresh.depth * 300, dir: -1, speed: 22, size: 1, phase: 0, mood: 'swim', timer: 2 });
  s.hooked = null;
  s.phase = 'caught';
  splash(s, 330, VIEW.waterY, 34, '#ffe9a8');
  sfx.caught(sp.rarity);
  checkQuests(s);
}

function loseFish(s, why) {
  if (s.hooked) { s.hooked.fish.mood = 'flee'; s.hooked.fish.timer = 1.6; }
  s.hooked = null;
  s.suitor = null;
  s.phase = 'ready';
  say(s, why, 3.2);
}

export function questProgress(s, q) {
  if (q.kind === 'catches') return s.catches;
  if (q.kind === 'species') return Object.keys(s.journal).length;
  if (q.kind === 'kilos') return Math.floor(s.kilos);
  if (q.kind === 'rare') return SPECIES.some((sp) => sp.rarity >= 3 && s.journal[sp.id]) ? 1 : 0;
  return 0;
}

function checkQuests(s) {
  for (const q of QUESTS) {
    if (!s.questsDone[q.id] && questProgress(s, q) >= q.goal) {
      s.questsDone[q.id] = true;
      s.coins += q.reward;
      s.banner = { text: `Quest done: ${q.text}  +${q.reward} coins`, until: s.t + 4 };
      sfx.quest();
    }
  }
}

function updateFish(s, dt) {
  for (const f of s.fish) {
    f.phase += dt * (2.2 + f.speed * 0.04);
    if (f.mood === 'hooked') continue;
    if (f.mood === 'curious' && (s.phase === 'waiting' || s.phase === 'bite')) {
      const tx = s.lure.x, ty = VIEW.waterY + 26 + s.lure.depth * 300;
      const dx = tx - f.x, dy = ty - f.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = d > 46 ? 66 : 14;
      f.x += (dx / d) * sp * dt;
      f.y += (dy / d) * sp * dt + Math.sin(s.t * 3 + f.phase) * 6 * dt;
      f.dir = dx >= 0 ? 1 : -1;
      continue;
    }
    if (f.mood === 'flee') {
      f.timer -= dt;
      f.x += f.dir * 190 * dt;
      if (f.timer <= 0) f.mood = 'swim';
    } else {
      f.x += f.dir * f.speed * dt;
      f.y += Math.sin(s.t * 1.4 + f.phase) * 7 * dt;
      f.timer -= dt;
      if (f.timer <= 0) { f.timer = rand(2, 6); if (Math.random() < 0.4) f.dir *= -1; }
    }
    if (f.x < 330) { f.x = 330; f.dir = 1; }
    if (f.x > 1252) { f.x = 1252; f.dir = -1; }
    f.y = clamp(f.y, VIEW.waterY + 34, 668);
  }
}

function updateReeling(s, dt) {
  const h = s.hooked;
  if (!h) return;
  const rod = ROD_LEVELS[s.rodLevel];
  h.runTimer -= dt;
  if (h.runTimer <= 0) {
    h.running = !h.running && h.stamina > 0.12;
    h.runTimer = h.running ? rand(0.9, 1.8) : rand(1.0, 2.2);
    if (h.running) splash(s, h.fish.x, VIEW.waterY, 10, '#dff4ff');
  }
  const pull = h.fish.sp.fight * (h.running ? 0.62 : 0.2) * clamp(h.stamina, 0.25, 1.4);
  if (s.reelHeld) {
    h.tension += (pull * 0.55 + 0.16 - s.lean * 0.1) * dt / rod.line;
    const gain = (46 * rod.reel) * clamp(1.25 - h.tension, 0.15, 1) * (h.running ? 0.35 : 1);
    h.distance -= gain * dt;
    h.stamina -= dt * (h.running ? 0.05 : 0.11);
    s.clickTimer -= dt;
    if (s.clickTimer <= 0) { s.clickTimer = 0.14; sfx.click(); }
  } else {
    h.tension -= 0.5 * dt;
    h.distance += (h.running ? 34 : 7) * dt;
    h.stamina = Math.min(1.6, h.stamina + dt * 0.02);
  }
  h.tension = clamp(h.tension, 0, 1.12);
  h.distance = clamp(h.distance, 0, 980);
  const f = h.fish;
  f.x = 300 + h.distance;
  f.y += ((VIEW.waterY + 60 + f.sp.depth * 190 + Math.sin(s.t * 5) * 16) - f.y) * dt * 2.4;
  f.dir = h.running ? 1 : -1;
  if (Math.random() < dt * 6) splash(s, f.x, VIEW.waterY, 3, '#eaf7ff');
  if (h.tension >= 1.1) { sfx.snap(); loseFish(s, 'The line snapped! Ease off when it runs'); return; }
  if (h.tension < 0.05) {
    h.slackTimer += dt;
    if (h.slackTimer > 2.4) { sfx.escape(); loseFish(s, 'Too much slack — it shook the hook free'); return; }
  } else h.slackTimer = 0;
  if (h.distance <= 46) landFish(s);
}

export function updateState(s, dt) {
  if (s.paused) return;
  s.t += dt;
  s.clockMin += dt * 0.5;
  if (s.clockMin >= 24 * 60) s.clockMin -= 24 * 60;
  s.weatherTimer -= dt;
  if (s.weatherTimer <= 0) {
    s.weatherTimer = rand(45, 75);
    s.weather = Math.floor(Math.random() * WEATHERS.length);
    s.wind = rand(-1, 1);
    say(s, `Weather turns: ${WEATHERS[s.weather].label.toLowerCase()} over ${SPOTS[s.spot].name}`, 2.6);
  }
  if (s.charging) {
    s.power += s.chargeDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.chargeDir = -1; }
    if (s.power <= 0.05) { s.power = 0.05; s.chargeDir = 1; }
  }
  if (s.phase === 'flying') {
    s.lure.vy += 900 * dt;
    s.lure.vx += s.wind * 26 * dt;
    s.lure.x += s.lure.vx * dt;
    s.lure.y += s.lure.vy * dt;
    if (s.lure.y >= VIEW.waterY && s.lure.vy > 0) {
      s.lure.x = clamp(s.lure.x, 360, 1246);
      landLure(s);
    }
  }
  if (s.phase === 'waiting') {
    s.lure.dip = Math.max(0, s.lure.dip - dt * 2.2);
    s.biteTimer -= dt;
    s.nibbleTimer -= dt;
    if (s.nibbleTimer <= 0 && s.biteTimer > 0.7) {
      s.nibbleTimer = rand(1.0, 2.0);
      s.lure.dip = 0.55;
      s.ripples.push({ x: s.lure.x, y: VIEW.waterY + 5, r: 4, life: 1.1, max: 1.1 });
      sfx.nibble();
    }
    if (s.biteTimer <= 0 && s.suitor) {
      s.phase = 'bite';
      s.biteWindow = 0.95;
      s.lure.dip = 1;
      splash(s, s.lure.x, VIEW.waterY, 12, '#ffffff');
      sfx.bite();
    }
  }
  if (s.phase === 'bite') {
    s.biteWindow -= dt;
    if (s.biteWindow <= 0) {
      if (s.suitor) { s.suitor.mood = 'flee'; s.suitor.timer = 1.4; }
      s.suitor = null;
      s.phase = 'ready';
      sfx.escape();
      say(s, 'It spat the bait and vanished. Cast again', 2.8);
    }
  }
  if (s.phase === 'reeling') updateReeling(s, dt);
  updateFish(s, dt);
  for (const p of s.particles) {
    p.life -= dt; p.vy += (p.gravity || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
  }
  s.particles = s.particles.filter((p) => p.life > 0);
  for (const r of s.ripples) { r.life -= dt; r.r += 46 * dt; }
  s.ripples = s.ripples.filter((r) => r.life > 0);
  if (Math.random() < dt * 2.4) {
    s.bubbles.push({ x: rand(360, 1240), y: rand(560, 690), r: rand(1.5, 4), v: rand(14, 34) });
  }
  for (const b of s.bubbles) { b.y -= b.v * dt; b.x += Math.sin(s.t * 2 + b.y * 0.05) * 8 * dt; }
  s.bubbles = s.bubbles.filter((b) => b.y > VIEW.waterY + 16);
}
