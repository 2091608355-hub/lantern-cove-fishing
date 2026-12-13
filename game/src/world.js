// Lantern Cove world data: fishing spots, species, baits and quests.
// Everything the simulation and the painter need to agree on lives here.

export const VIEW = { w: 1280, h: 720, waterY: 318, pierX: 238, pierY: 300 };

export const SPOTS = [
  {
    id: 'cove', name: 'Lantern Cove', tag: 'dawn water, gentle fish', unlock: 0,
    sky: ['#2b4a7a', '#7fb0d8', '#f6c98b'], sun: '#ffd98a', sunX: 1010, sunY: 150,
    hill: '#33506e', hillFar: '#5d7f9e', water: ['#2e7fa8', '#155e86', '#0a3d5e'],
    sand: '#c9b083', plant: '#2e8b6e', mood: 'dawn',
  },
  {
    id: 'marsh', name: 'Reedwater Marsh', tag: 'green shallows, hungry perch', unlock: 140,
    sky: ['#7ec8e3', '#bfe8d8', '#fdf3c0'], sun: '#fff3b0', sunX: 1080, sunY: 96,
    hill: '#4a7a52', hillFar: '#84b07e', water: ['#3fae8a', '#1f7a66', '#0d4a44'],
    sand: '#b8a878', plant: '#37a05a', mood: 'day',
  },
  {
    id: 'trench', name: 'Emberdeep Trench', tag: 'night water, rare giants', unlock: 380,
    sky: ['#120e2e', '#2c2158', '#5a3a7a'], sun: '#f4ecd8', sunX: 1050, sunY: 110,
    hill: '#241c44', hillFar: '#3d2f66', water: ['#274b8f', '#16305f', '#081a3a'],
    sand: '#6a5a78', plant: '#7a4a9e', mood: 'night',
  },
];

// depth: preferred lure depth 0 (surface) .. 1 (bottom)
// baits: which baits tempt this species most
export const SPECIES = [
  { id: 'minnow', name: 'Silver Minnow', spot: 0, rarity: 1, kg: [0.08, 0.3], value: 6, depth: 0.18, baits: ['worm', 'cricket'], body: '#cfe3ee', belly: '#f4f9fc', fin: '#8fb8cc', pattern: 'stripe', fight: 0.25 },
  { id: 'perch', name: 'Amber Perch', spot: 0, rarity: 1, kg: [0.3, 1.1], value: 14, depth: 0.4, baits: ['worm', 'shrimp'], body: '#e8a84c', belly: '#fbe3ae', fin: '#c46a2e', pattern: 'bars', fight: 0.45 },
  { id: 'trout', name: 'Speckled Trout', spot: 0, rarity: 2, kg: [0.6, 2.4], value: 30, depth: 0.55, baits: ['cricket', 'glow'], body: '#7ab5a0', belly: '#eef3d8', fin: '#e88a6a', pattern: 'spots', fight: 0.65 },
  { id: 'koi', name: 'Lantern Koi', spot: 0, rarity: 3, kg: [1.2, 3.6], value: 85, depth: 0.35, baits: ['shrimp', 'glow'], body: '#f6f0e2', belly: '#ffffff', fin: '#e85a3c', pattern: 'patches', fight: 0.7 },
  { id: 'sunfish', name: 'Marsh Sunfish', spot: 1, rarity: 1, kg: [0.2, 0.8], value: 16, depth: 0.3, baits: ['cricket', 'worm'], body: '#f2c94c', belly: '#fdf0b8', fin: '#5a9e6e', pattern: 'bars', fight: 0.4 },
  { id: 'pike', name: 'Reed Pike', spot: 1, rarity: 2, kg: [1.0, 4.2], value: 48, depth: 0.6, baits: ['shrimp', 'glow'], body: '#5a8a4c', belly: '#dce8b8', fin: '#3c6234', pattern: 'spots', fight: 0.85 },
  { id: 'catfish', name: 'Mudwhisker Catfish', spot: 1, rarity: 2, kg: [1.5, 5.5], value: 55, depth: 0.85, baits: ['worm', 'shrimp'], body: '#6a6e8a', belly: '#c8c4d8', fin: '#484c66', pattern: 'plain', fight: 0.8 },
  { id: 'frogfish', name: 'Jade Frogfish', spot: 1, rarity: 3, kg: [0.5, 1.6], value: 110, depth: 0.75, baits: ['glow', 'cricket'], body: '#3ecf8e', belly: '#d8f8e2', fin: '#1f9e66', pattern: 'spots', fight: 0.6 },
  { id: 'eel', name: 'Violet Ribbon Eel', spot: 2, rarity: 2, kg: [0.8, 2.8], value: 90, depth: 0.65, baits: ['glow', 'shrimp'], body: '#8a5ae8', belly: '#d8c8fc', fin: '#5a34b8', pattern: 'stripe', fight: 0.9 },
  { id: 'angler', name: 'Ember Anglerfish', spot: 2, rarity: 3, kg: [2.0, 6.5], value: 180, depth: 0.9, baits: ['glow'], body: '#3c3a5e', belly: '#7a76a8', fin: '#e8763c', pattern: 'spots', fight: 1.0 },
  { id: 'moonfish', name: 'Moonfin Opah', spot: 2, rarity: 3, kg: [2.5, 7.5], value: 220, depth: 0.5, baits: ['shrimp', 'glow'], body: '#e86a8a', belly: '#fcd8e2', fin: '#b83c5e', pattern: 'patches', fight: 0.95 },
  { id: 'golden', name: 'Golden Carp of Dawn', spot: 0, rarity: 4, kg: [2.0, 5.0], value: 320, depth: 0.45, baits: ['glow'], body: '#f8c832', belly: '#fff0b0', fin: '#e88a1c', pattern: 'patches', fight: 1.1 },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', cost: 3, color: '#e88a9e', note: 'steady, honest bait' },
  { id: 'cricket', name: 'Cricket', cost: 5, color: '#8ac86a', note: 'surface fish love it' },
  { id: 'shrimp', name: 'Pink Shrimp', cost: 9, color: '#f6a08a', note: 'rich fish, rich smell' },
  { id: 'glow', name: 'Glow Minnow', cost: 16, color: '#7ef0e0', note: 'shines in deep water' },
];

export const QUESTS = [
  { id: 'first', text: 'Land your first fish', goal: 1, kind: 'catches', reward: 20 },
  { id: 'variety', text: 'Catch 4 different species', goal: 4, kind: 'species', reward: 60 },
  { id: 'heavy', text: 'Basket 12 kg of fish', goal: 12, kind: 'kilos', reward: 90 },
  { id: 'rare', text: 'Catch a rarity-3 fish', goal: 1, kind: 'rare', reward: 120 },
  { id: 'legend', text: 'Catch 15 fish in all', goal: 15, kind: 'catches', reward: 200 },
];

export const ROD_LEVELS = [
  { name: 'Bamboo Rod', line: 1.0, reel: 1.0, cost: 0 },
  { name: 'Cedar Rod', line: 1.3, reel: 1.2, cost: 120 },
  { name: 'Carbon Rod', line: 1.65, reel: 1.45, cost: 300 },
  { name: 'Moonwood Rod', line: 2.1, reel: 1.75, cost: 650 },
];

export const WEATHERS = [
  { id: 'calm', label: 'Calm', bite: 1.0, icon: 'sun' },
  { id: 'breeze', label: 'Breeze', bite: 1.15, icon: 'wind' },
  { id: 'drizzle', label: 'Drizzle', bite: 1.35, icon: 'rain' },
  { id: 'mist', label: 'Mist', bite: 1.2, icon: 'mist' },
];

export function speciesForSpot(spotIndex) {
  return SPECIES.filter((s) => s.spot === spotIndex || s.id === 'golden' && spotIndex === 0);
}

export function baitById(id) {
  return BAITS.find((b) => b.id === id) || BAITS[0];
}
