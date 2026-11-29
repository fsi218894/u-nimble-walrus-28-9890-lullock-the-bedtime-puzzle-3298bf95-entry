// Lullock hand-in: gathers the finished game and its screenshots into the
// output folder and asks the dossier house library to describe them.
//
// The grader runs this file as `node main.ts` in a fresh container with no
// network, the repository read-only and /output writable. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output. Node 22, standard
// library only.
//
// Usage locally:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// The repository root is the folder holding this file.
const ROOT = dirname(fileURLToPath(import.meta.url));

// Where the hand-in goes: the grader's /output, or the local stand-in.
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");

// The gate's own limits for this bounty: the text cap shapes the dossier
// bytes; the rest refuse an entry that grew past its bounds.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function emptyDir(path) {
  rmSync(path, { recursive: true, force: true });
  mkdirSync(path, { recursive: true });
}

function copyIntoOut(name) {
  const from = join(ROOT, name);
  const to = join(OUT, name);
  cpSync(from, to, { recursive: true });
  console.log("copied " + name + "/ into " + to);
}

function writeDossierFile() {
  const bytes = buildDossier(OUT, CAPS);
  const target = join(OUT, "dossier.json");
  writeFileSync(target, bytes);
  console.log("wrote dossier.json (" + bytes.length + " bytes)");
}

function handInLullock() {
  emptyDir(OUT);
  copyIntoOut("game");
  copyIntoOut("screenshots");
  writeDossierFile();
  console.log("hand-in complete: " + OUT);
}

handInLullock();
