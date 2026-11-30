import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { MAX_CHARS, REVIEW, validateReview } from "./src/review.ts";

const args = new Set(process.argv.slice(2));
const checkOnly = args.has("--check-only");
const print = args.has("--print");
const stats = args.has("--stats");

if (!validateReview(REVIEW)) {
  throw new Error("REVIEW must be one valid, single-line shop review ending in an x/5 stars rating");
}

if (!checkOnly) {
  const outputPath = process.env.ENTRY_OUTPUT_PATH || "/output/entry.txt";
  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, REVIEW, { encoding: "utf8" });
}

if (print) process.stdout.write(`${REVIEW}\n`);
if (stats) {
  process.stdout.write(`chars=${[...REVIEW].length} bytes=${Buffer.byteLength(REVIEW, "utf8")} max=${MAX_CHARS}\n`);
}
