// Entry program for the make.fun bounty "Boost make.fun's newest posts on X"
// (boost-x-daily-20261207-2000). Node 22, standard library only.
//
// The entry itself is four posts on X, all from one public account, each one
// quoting or replying directly to a different one of make.fun's newest posts.
// This program does the only thing the harness asks of it: it hands the list
// of those four posts over to the output directory, byte for byte, and exits
// 0. Nothing it writes is scored — the house reads POSTS.json from the
// repository and the posts' counts from X.
//
// How the grader runs it (from the repository root):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader's container the two environment variables are unset, so
// the program falls back to /bot and /output.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SOURCE_DIR = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const TARGET_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const LIST_NAME = "POSTS.json";

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

let raw;
try {
  raw = readFileSync(join(SOURCE_DIR, LIST_NAME), "utf8");
} catch (err) {
  fail(`could not read ${LIST_NAME} from ${SOURCE_DIR}: ${err.message}`);
}

let list;
try {
  list = JSON.parse(raw);
} catch (err) {
  fail(`${LIST_NAME} is not valid JSON: ${err.message}`);
}

if (!list || !Array.isArray(list.posts) || list.posts.length === 0 || list.posts.length > 4) {
  fail(`${LIST_NAME} must hold an object with a "posts" array of 1 to 4 addresses`);
}
for (const address of list.posts) {
  if (typeof address !== "string" || !/^https:\/\/(www\.|mobile\.)?(x|twitter)\.com\/[^/]+\/status\/\d+/.test(address)) {
    fail(`${LIST_NAME} holds an entry that is not an X post address: ${String(address)}`);
  }
}

try {
  mkdirSync(TARGET_DIR, { recursive: true });
  writeFileSync(join(TARGET_DIR, LIST_NAME), raw);
} catch (err) {
  fail(`could not write ${LIST_NAME} to ${TARGET_DIR}: ${err.message}`);
}
