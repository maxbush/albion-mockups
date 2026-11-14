#!/usr/bin/env node
// Local CMS preview: rebuilds generated content whenever Tina (or anyone) writes to content/ or data/tutors/, and runs next dev.
import { watch } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = { ...process.env, TUTORS_PREVIEW: process.env.TUTORS_PREVIEW ?? "1", NEXT_PUBLIC_TINA_EDIT: "1" };
const rebuild = () => {
  for (const s of ["build-content.mjs", "build-tutors.mjs"]) spawnSync("node", [join(ROOT, "scripts", s)], { cwd: ROOT, env, stdio: "inherit" });
};

rebuild();
let timer;
for (const dir of ["content", join("data", "tutors")]) {
  watch(join(ROOT, dir), { recursive: true }, () => {
    clearTimeout(timer);
    timer = setTimeout(rebuild, 300);
  });
}
const next = spawn("npx", ["next", "dev", ...process.argv.slice(2)], { cwd: ROOT, env, stdio: "inherit" });
next.on("exit", (code) => process.exit(code ?? 0));
