// Sunnyplot Garden — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ into the output
// directory and writes dossier.json with the kit's vendored library, so the
// judge can read the game. It also prints a short summary of what was handed
// in, and refuses loudly (exit code 1) when the dossier is refused instead
// of writing a partial hand-in. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function countFiles(dir) {
  let total = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    total += entry.isDirectory() ? countFiles(path) : 1;
  }
  return total;
}

function handIn() {
  const gameDir = join(repoRoot, 'game');
  const shotsDir = join(repoRoot, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) {
    console.error('main.ts: game/index.html is missing — nothing to hand in.');
    process.exitCode = 1;
    return;
  }
  const shotFiles = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
    : [];
  if (shotFiles.length === 0) {
    console.error('main.ts: screenshots/ has no images — the judge needs real renders of the game.');
    process.exitCode = 1;
    return;
  }
  if (shotFiles.length > DOSSIER_MAX_IMAGES) {
    console.error(`main.ts: ${shotFiles.length} screenshots, but the dossier allows at most ${DOSSIER_MAX_IMAGES}.`);
    process.exitCode = 1;
    return;
  }

  mkdirSync(outDir, { recursive: true });
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

  let dossier;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(
        `main.ts: dossier refused — ${err.message} ` +
        `(limits: ${DOSSIER_MAX_IMAGES} images, ${DOSSIER_MAX_BYTES} bytes per dossier)`,
      );
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const dossierBytes = Buffer.byteLength(dossier, 'utf8');
  console.log(`Sunnyplot Garden handed in to ${outDir}`);
  console.log(`  game files: ${countFiles(join(outDir, 'game'))}`);
  console.log(`  screenshots: ${shotFiles.join(', ')}`);
  console.log(`  dossier.json: ${dossierBytes} bytes`);
}

handIn();
