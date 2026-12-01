// Post-build workaround for the Next.js 16 Windows static-export bug
// (https://github.com/vercel/next.js/issues/85374): on Windows the export writes
// RSC segment payloads into nested directories (out/ru/blog/__next.ru/$c$slug.txt)
// while the client router requests flat dot-joined filenames
// (out/ru/blog/__next.ru.$c$slug.txt) — every prefetch 404s.
// This script moves the nested files into their flat dot-joined names.
import { readdirSync, statSync, renameSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";

const OUT = new URL("../out/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

let moved = 0;
let dirsRemoved = 0;

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (!statSync(full).isDirectory()) continue;
    if (entry.startsWith("__next.")) {
      flatten(full, dir, entry);
      dirsRemoved++;
    } else {
      walk(full);
    }
  }
}

// Recursively collect files under a `__next.*` directory and rewrite each one
// as a flat dot-joined file in the parent directory.
function flatten(nextDir, parentDir, prefix) {
  const walkInner = (dir, parts) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        walkInner(full, [...parts, entry]);
      } else {
        const flatName = [prefix, ...parts, entry].join(".");
        const target = join(parentDir, flatName);
        if (existsSync(target)) rmSync(target);
        renameSync(full, target);
        moved++;
      }
    }
  };
  walkInner(nextDir, []);
  rmSync(nextDir, { recursive: true, force: true });
}

walk(OUT);
console.log(`fix-rsc-paths: flattened ${moved} files from ${dirsRemoved} nested __next.* dirs`);
