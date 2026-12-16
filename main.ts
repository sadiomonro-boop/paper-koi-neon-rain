// main.ts — hands Paper Koi & Neon Rain in for judging (Node 22, stdlib only).
// Copies game/ and screenshots/ from beside this file to /output (or
// MAKEFUN_OUTPUT_DIR outside the grader) and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, so the dossier is
// byte-for-byte the one the gate rebuilds from the same files.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps for this bounty: only text_max_bytes shapes the dossier
// bytes; the rest refuse an entry the scorer would refuse anyway (more than
// 4 screenshots, one over 256 KiB, an oversized game/ tree).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts — nothing to hand in`);
  }
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
// game/ first, then screenshots/, then the dossier built from both — the
// same order the gate rebuilds, so two runs write identical bytes.
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(out, caps);
writeFileSync(join(out, 'dossier.json'), dossier);
console.log(`Paper Koi & Neon Rain: game/, screenshots/ and dossier.json (${dossier.length} bytes) written to ${out}`);
console.log('Six scenes, 54 planted differences, zero network requests. Good hunting!');
