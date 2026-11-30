import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAX_CHARS, REVIEW, validateReview } from "../src/review.ts";

const tempDir = mkdtempSync(join(tmpdir(), "makefun-review-"));

try {
  const outputs = [join(tempDir, "first.txt"), join(tempDir, "second.txt")];
  const originalOutputPath = process.env.ENTRY_OUTPUT_PATH;
  process.env.ENTRY_OUTPUT_PATH = outputs[0];
  await import("../main.ts?verify=first");
  process.env.ENTRY_OUTPUT_PATH = outputs[1];
  await import("../main.ts?verify=second");
  if (originalOutputPath === undefined) delete process.env.ENTRY_OUTPUT_PATH;
  else process.env.ENTRY_OUTPUT_PATH = originalOutputPath;

  const first = readFileSync(outputs[0]);
  const second = readFileSync(outputs[1]);
  assert.deepEqual(first, second, "output must be byte-for-byte deterministic");
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(first);
  assert.equal(decoded, REVIEW);
  assert.ok([...decoded].length >= 1 && [...decoded].length <= MAX_CHARS);
  assert.ok(!/[\r\n\u2028\u2029]/u.test(decoded), "output must be a single line");
  assert.ok(!/[\r\n]$/u.test(decoded), "output must have no trailing newline");
  assert.match(decoded, /[1-5]\/5 stars$/u, "review must end in a star rating out of five");

  assert.equal(validateReview("A fair human review. 4/5 stars"), true);
  assert.equal(validateReview(`${"x".repeat(MAX_CHARS - 10)} 4/5 stars`), true);
  assert.equal(validateReview("  "), false);
  assert.equal(validateReview("line one\nline two 3/5 stars"), false);
  assert.equal(validateReview(`${"x".repeat(MAX_CHARS - 9)} 4/5 stars`), false);
  assert.equal(validateReview("Résumé complete. 4/5 stars"), true);
  assert.equal(validateReview("A review\u2028with a line break 4/5 stars"), false);
  assert.equal(validateReview("A review without a rating"), false);
  assert.equal(validateReview("A review with a fake 6/5 stars"), false);
  assert.equal(validateReview("A review ending in whitespace. 4/5 stars "), false);
  assert.equal(validateReview("\ud800 4/5 stars"), false);

  process.stdout.write("verify: passed\n");
} finally {
  rmSync(tempDir, { recursive: true, force: true });
}
