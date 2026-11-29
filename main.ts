// HomeLedger hand-in program (Node 22, standard library only).
// Copies app/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with the vendored make.fun
// dossier library. The grader runs it twice; both runs write the same
// bytes because the inputs are fixed files and buildDossier is pure.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Caps from the bounty rules: the dossier text cap, the screenshot cap,
// and the app/ size caps. Anything over them is refused, here and by
// the scorer, so we check first and say why instead of writing a
// dossier the scorer would throw away.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function countEntries(dir) {
  let entries = 0;
  let bytes = 0;
  const walk = (d) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      const st = statSync(p);
      entries += 1;
      if (st.isDirectory()) walk(p);
      else bytes += st.size;
    }
  };
  walk(dir);
  return { entries, bytes };
}

const problems = [];
const appDir = join(repoRoot, "app");
if (!existsSync(appDir)) problems.push("app/ is missing");
else {
  const { entries, bytes } = countEntries(appDir);
  if (entries > caps.app_max_files) problems.push(`app/ has ${entries} entries (max ${caps.app_max_files})`);
  if (bytes > caps.app_max_bytes) problems.push(`app/ is ${bytes} bytes (max ${caps.app_max_bytes})`);
}
const shotsDir = join(repoRoot, "screenshots");
if (!existsSync(shotsDir)) problems.push("screenshots/ is missing");
else {
  const shots = readdirSync(shotsDir).filter((n) => !n.startsWith("."));
  if (shots.length === 0) problems.push("screenshots/ holds no image");
  if (shots.length > caps.screenshots.max) problems.push(`screenshots/ has ${shots.length} images (max ${caps.screenshots.max})`);
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > caps.screenshots.max_bytes) problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots.max_bytes})`);
  }
}
if (problems.length > 0) {
  for (const p of problems) console.error("main.ts: " + p);
  process.exitCode = 1;
} else {
  mkdirSync(outDir, { recursive: true });
  cpSync(appDir, join(outDir, "app"), { recursive: true });
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
  try {
    writeFileSync(join(outDir, "dossier.json"), buildDossier(outDir, caps));
    console.log(`main.ts: wrote ${outDir}/dossier.json`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error("main.ts: buildDossier refused this entry: " + err.message);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}
