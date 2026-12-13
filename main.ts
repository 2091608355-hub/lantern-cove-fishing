// Lantern Cove — hand-in program.
// Copies the playable game and its screenshots into the output folder and
// writes the dossier the judges read, using the vendored make.fun library.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly before copying if the entry is incomplete: the game page, its
// four screenshots and the vendored dossier library must all be present.
import { existsSync, readdirSync } from 'node:fs';
const required = ['game/index.html', 'game/src/main.js', 'vendor/makefun-game.ts'];
for (const rel of required) {
  if (!existsSync(join(root, rel))) throw new Error(`Lantern Cove entry is missing ${rel}`);
}
const shots = existsSync(join(root, 'screenshots'))
  ? readdirSync(join(root, 'screenshots')).filter((name) => /\.(png|jpe?g)$/i.test(name))
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`Lantern Cove needs 3 or 4 screenshots, found ${shots.length}`);
}

mkdirSync(out, { recursive: true });
cpSync(join(root, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Lantern Cove handed in: ${dossier.length} dossier bytes`);
