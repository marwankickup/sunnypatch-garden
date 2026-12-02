// Sunnypatch Garden — the hand-in program (Node 22, standard library only).
// The game is this directory's game/ folder, plain static files a desktop
// browser loads offline (game/index.html and its ES modules, no library, no
// network request). The program copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the
// judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files, in
// all, or a path under game/ over 1000 bytes: game/ counts beside /output's
// own 1000-entry cap, its screenshots/ and dossier.json).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print a short inventory of
  // what was handed in beside its words, and exit 1. The grader keeps a
  // run's output from you, so a local run (above) is where you read this.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(inventory(out));
  process.exitCode = 1;
}

// ---- a short inventory of the handed-in tree, for the refusal above ----

/** One line per top-level entry: what is in /output and how big it is. */
function inventory(dir: string): string {
  const lines: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  for (const name of ['game', 'screenshots']) {
    const root = join(dir, name);
    let files = 0;
    let bytes = 0;
    const walk = (d: string): void => {
      for (const entry of readdirSync(d, { withFileTypes: true })) {
        const path = join(d, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.isFile()) {
          files += 1;
          bytes += lstatSync(path).size;
        }
      }
    };
    try {
      walk(root);
    } catch {
      lines.push(`  ${name}/: cannot be read`);
      continue;
    }
    lines.push(`  ${name}/: ${n(files)} files, ${n(bytes)} bytes`);
    if (name === 'game') {
      const index = join(root, 'index.html');
      try {
        const size = lstatSync(index).size;
        lines.push(`  game/index.html: ${n(size)} bytes (max ${n(INDEX_HTML_MAX_BYTES)})`);
      } catch {
        lines.push('  game/index.html: missing');
      }
    }
    if (name === 'screenshots') {
      const shots = readdirSync(root)
        .filter((f) => !f.startsWith('.'))
        .sort();
      for (const shot of shots) {
        const size = lstatSync(join(root, shot)).size;
        const over = size > 262144 ? ' — over the 256 KiB per-image cap' : '';
        lines.push(`  screenshots/${shot}: ${n(size)} bytes${over}`);
      }
      if (shots.length > DOSSIER_MAX_IMAGES) {
        lines.push(`  screenshots/: ${shots.length} files (max ${DOSSIER_MAX_IMAGES})`);
      }
    }
  }
  lines.push(`  caps: game paths at most ${n(GAME_PATH_MAX_BYTES)} bytes`);
  return lines.join('\n');
}
