#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const FORBIDDEN = [
  /synthesis-react/i,
  /synthesis_kernel/i,
  /synthesis_engine/i,
  /Synthesis React/i,
];

const IGNORE_DIRS = new Set(["node_modules", ".git", "dist", "target", "__pycache__", ".pytest_cache"]);

function walk(dir, hits = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, hits);
    } else {
      // Skip this guard script itself
      if (path.resolve(full) === path.resolve("scripts/verify_rebrand.mjs")) continue;
      const text = fs.readFileSync(full, "utf8");
      for (const rx of FORBIDDEN) {
        if (rx.test(text)) {
          hits.push({ file: path.relative(process.cwd(), full), pattern: rx.toString() });
        }
      }
    }
  }
  return hits;
}

const hits = walk(process.cwd());
if (hits.length > 0) {
  console.error("REBRAND GUARD FAILED — Found legacy references:");
  for (const h of hits) console.error(`  ${h.file} matched ${h.pattern}`);
  process.exit(1);
}
console.log("REBRAND GUARD PASS — 0 legacy synthesis-react / synthesis_kernel / synthesis_engine references found.");
