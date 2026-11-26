// SG in Numbers — the hand-in program (Node 22, standard library only).
// The site is this directory's app/ folder: plain static files a browser
// opens at app/index.html (two small scripts, one stylesheet, no build
// step). Everything it runs, styles or shows lives in its own files —
// nothing is fetched over the network. This program copies app/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (the screenshots, the
// first load's files and bytes, and the source), using the vendored make.fun
// library. Leave vendor/makefun-frontend.ts untouched: the scorer requires
// dossier.json to be byte for byte what its own copy writes.
//
// Serve it locally with `node serve.ts` in the kit, or any static server
// pointed at app/ (for example `python3 -m http.server --directory app`),
// then open the pages in desktop Chrome and at a phone's size. Put 3 or 4
// PNG or JPEG screenshots of it running in screenshots/ (the first by name
// is the cover; one may be a 390 x 844 phone view), and run it.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });

// Self-check before copying: the scorer refuses more than 4 screenshots or
// any one over 256 KiB, so verify the count and sizes here, before a bad
// screenshots/ folder can reach the dossier build.
const shotsDir = join(here, 'screenshots');
const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.') && statSync(join(shotsDir, f)).isFile());
if (shots.length < 3 || shots.length > 4) throw new Error(`screenshots: expected 3-4 images, found ${shots.length}`);
for (const f of shots) {
  const bytes = statSync(join(shotsDir, f)).size;
  if (bytes > 262144) throw new Error(`screenshots/${f}: ${bytes} bytes, over the 256 KiB cap`);
}

// Extra gate self-check (reviser, 2026-11-26): the scorer refuses an entry
// whose app/index.html is missing or over 1 MiB, so verify the entry point
// itself before copying anything. A missing or oversized index.html means
// the site cannot load at all, and no dossier should be built from it.
const indexPath = join(here, 'app', 'index.html');
if (!existsSync(indexPath)) throw new Error('app/index.html: missing, the site has no entry point');
const indexBytes = statSync(indexPath).size;
if (indexBytes > 1048576) throw new Error(`app/index.html: ${indexBytes} bytes, over the 1 MiB cap`);

cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The dossier is the judge's whole view of the site (screenshots + the first
// load's files and bytes + the source, capped at 160 KiB of text), so it must
// be written by buildDossier itself, byte for byte — never hand-edited —
// or the dossier_matches gate fails. The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files and directories in app/ or
// 16 MiB of app files: app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
