// main.ts — hand-in for "SG by the Numbers" (Node 22, standard library only).
//
// What this program does: it takes the finished site in app/ and the
// screenshots in screenshots/ next to this file, copies both into the
// output directory, and asks the vendored make.fun library to write
// dossier.json there — the summary the judge reads (screenshots, the
// files and bytes of the first load, and the source). The dossier must
// come from buildDossier itself, byte for byte; hand-editing it would
// fail the dossier_matches gate, so this file never touches it.
//
// The site itself is plain static files — seven HTML pages, one
// stylesheet, two small scripts, no build step — and it fetches nothing
// from the network. To look at it, point any static server at app/
// (for example `python3 -m http.server --directory app`) and open
// app/index.html. vendor/makefun-frontend.ts stays untouched.
//
// Three gates run before/after the build and refuse to emit a dossier
// the scorer would reject: (1) screenshots 3–4, each ≤256 KiB;
// (2) app/index.html present and ≤1 MiB; (3) dossier.json ≤1.5 MiB.
//
// Outside the grader's container, /output does not exist, so
// MAKEFUN_OUTPUT_DIR stands in for it:
//   MAKEFUN_OUTPUT_DIR=/tmp/out-stats2 node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const shotsFolder = join(root, 'screenshots');
const entryPoint = join(root, 'app', 'index.html');

function fail(message: string): never {
  throw new Error(message);
}

// Gate 1 — screenshots: the scorer refuses more than 4, or any single
// image over 256 KiB, so check the folder before anything is copied.
const shotNames = readdirSync(shotsFolder).filter(
  (name) => !name.startsWith('.') && statSync(join(shotsFolder, name)).isFile(),
);
if (shotNames.length < 3 || shotNames.length > 4) {
  fail(`screenshots: need 3-4 images, found ${shotNames.length}`);
}
for (const name of shotNames) {
  const size = statSync(join(shotsFolder, name)).size;
  if (size > 262144) fail(`screenshots/${name}: ${size} bytes, over the 256 KiB cap`);
}

// Gate 2 — entry point: a missing or oversized app/index.html means the
// site cannot load at all, so refuse to build a dossier from it.
if (!existsSync(entryPoint)) fail('app/index.html: missing, the site has no entry point');
const entrySize = statSync(entryPoint).size;
if (entrySize > 1048576) fail(`app/index.html: ${entrySize} bytes, over the 1 MiB cap`);

mkdirSync(destination, { recursive: true });
cpSync(join(root, 'app'), join(destination, 'app'), { recursive: true });
mkdirSync(join(destination, 'screenshots'), { recursive: true });
cpSync(shotsFolder, join(destination, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): text_max_bytes shapes the
// dossier bytes; the rest refuse entries the scorer would refuse — more
// than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files (app/ counts beside the
// output folder's own 1000-entry cap, its screenshots/ and dossier.json).
writeFileSync(
  join(destination, 'dossier.json'),
  buildDossier(destination, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Gate 3 — dossier size: the scorer refuses a dossier over 1.5 MiB, so
// verify the file buildDossier just wrote before reporting success.
const dossierPath = join(destination, 'dossier.json');
const dossierSize = statSync(dossierPath).size;
if (dossierSize > 1572864) {
  fail(`dossier.json: ${dossierSize} bytes, over the 1.5 MiB cap`);
}
