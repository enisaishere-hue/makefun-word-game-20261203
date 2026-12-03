// Syllable Storm hand-in: copies the static game and the screenshots into the
// output directory and writes the dossier the judge reads, with the vendored
// make.fun library. Standard library only; no network, no install step.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps, as the kit's RULES.txt states them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
// Pre-flight: fail fast with a plain message when the game entry point or
// the screenshots are missing, instead of a cryptic cap error downstream.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing; nothing to hand in.');
  process.exit(1);
}
if (!existsSync(join(here, 'screenshots')) || readdirSync(join(here, 'screenshots')).length === 0) {
  console.error('main.ts: screenshots/ is empty; the judge needs 3 shots.');
  process.exit(1);
}
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    // buildDossier stops at its first refusal; its message names the cap.
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
