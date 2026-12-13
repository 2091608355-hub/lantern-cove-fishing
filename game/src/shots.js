// Screenshot staging: ?shot=cover|cast|reel|catch poses the real game in a
// representative moment so the entry screenshots show actual gameplay.

import { VIEW, SPECIES } from './world.js';

function fish(id, x, y, dir, size, mood = 'swim') {
  const sp = SPECIES.find((item) => item.id === id);
  return { sp, x, y, dir, size, speed: 22, phase: x * 0.01, mood, timer: 3 };
}

function base(s) {
  s.toast = null;
  s.banner = null;
  s.unlocked = [true, true, true];
  s.baitCounts = { worm: 6, cricket: 4, shrimp: 3, glow: 2 };
  s.journal = { minnow: 3, perch: 2, trout: 1, sunfish: 2 };
  s.questsDone = { first: true, variety: true };
  s.bubbles = [
    { x: 720, y: 520, r: 3, v: 20 }, { x: 760, y: 470, r: 2.2, v: 18 },
    { x: 1020, y: 560, r: 3.6, v: 22 }, { x: 480, y: 600, r: 2.6, v: 16 },
  ];
  s.ripples = [
    { x: 880, y: VIEW.waterY + 5, r: 34, life: 1.1, max: 1.4 },
    { x: 880, y: VIEW.waterY + 5, r: 58, life: 0.8, max: 1.4 },
  ];
}

export function applyShot(s, name) {
  if (!name) return false;
  base(s);
  s.shot = name;
  s.t = 12.4;
  if (name === 'cover') {
    s.spot = 0; s.phase = 'waiting'; s.coins = 214; s.catches = 7; s.kilos = 9.4;
    s.baitSel = 'glow'; s.weather = 1; s.wind = 0.4; s.clockMin = 6 * 60 + 42;
    s.lure = { x: 880, y: VIEW.waterY, vx: 0, vy: 0, depth: 0.45, dip: 0.3 };
    s.fish = [
      fish('minnow', 560, 392, 1, 0.9), fish('perch', 700, 470, 1, 1.05),
      fish('trout', 838, 492, 1, 1.15, 'curious'), fish('koi', 1060, 430, -1, 1.2),
      fish('perch', 1150, 540, -1, 0.95), fish('minnow', 470, 520, 1, 0.8),
      fish('trout', 980, 590, -1, 1.0), fish('golden', 1180, 380, -1, 1.05),
    ];
    s.suitor = s.fish[2];
  } else if (name === 'cast') {
    s.spot = 1; s.phase = 'ready'; s.coins = 168; s.catches = 5; s.kilos = 6.2;
    s.baitSel = 'shrimp'; s.weather = 0; s.wind = -0.3; s.clockMin = 11 * 60 + 5;
    s.aim = -0.66; s.charging = true; s.power = 0.78;
    s.fish = [
      fish('sunfish', 620, 420, 1, 1.0), fish('pike', 900, 520, -1, 1.25),
      fish('catfish', 1080, 620, -1, 1.2), fish('sunfish', 760, 470, 1, 0.85),
      fish('frogfish', 520, 590, 1, 0.95), fish('pike', 1180, 450, -1, 1.0),
    ];
    s.ripples = [];
  } else if (name === 'reel') {
    s.spot = 2; s.phase = 'reeling'; s.coins = 512; s.catches = 12; s.kilos = 21.6;
    s.baitSel = 'glow'; s.weather = 3; s.wind = 0.2; s.clockMin = 22 * 60 + 18;
    s.rodLevel = 1;
    const hooked = fish('moonfish', 730, 452, 1, 1.45, 'hooked');
    s.fish = [
      hooked, fish('eel', 520, 560, 1, 1.1), fish('angler', 1080, 610, -1, 1.3),
      fish('eel', 980, 430, -1, 0.95), fish('moonfish', 1160, 500, -1, 1.0),
    ];
    s.hooked = { fish: hooked, kg: 5.4, stamina: 0.82, distance: 430, tension: 0.74, runTimer: 1, running: true, slackTimer: 0 };
    s.ripples = [{ x: 730, y: VIEW.waterY + 5, r: 44, life: 1, max: 1.4 }];
    s.particles = Array.from({ length: 14 }, (_, i) => ({
      x: 676 + ((i * 53) % 130), y: VIEW.waterY - 6 - ((i * i * 17) % 52),
      vx: 0, vy: 0, life: 0.7, max: 0.8, size: 2.4 + (i % 3), color: '#dff4ff', gravity: 0,
    }));
  } else if (name === 'catch') {
    s.spot = 0; s.phase = 'caught'; s.coins = 486; s.catches = 9; s.kilos = 14.8;
    s.baitSel = 'glow'; s.weather = 2; s.wind = 0.1; s.clockMin = 7 * 60 + 26;
    s.bestKg = 3.84;
    s.journal = { minnow: 3, perch: 2, trout: 2, koi: 1, sunfish: 1 };
    s.caughtCard = {
      sp: SPECIES.find((item) => item.id === 'golden'),
      kg: 3.84, cm: 71, value: 274, isNew: true,
    };
    s.banner = null;
    s.fish = [
      fish('minnow', 560, 410, 1, 0.9), fish('koi', 1020, 460, -1, 1.15),
      fish('trout', 820, 560, 1, 1.05), fish('perch', 1160, 520, -1, 0.95),
    ];
  } else {
    s.shot = null;
    return false;
  }
  return true;
}
