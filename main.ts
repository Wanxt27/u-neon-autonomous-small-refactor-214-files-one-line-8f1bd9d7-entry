import { mkdirSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join } from "node:path";

// --- text: the one-line commit message for the 'small refactor' ---
const TEXT =
  "small refactor: 214 files, +3,812/-3,809 lines. nothing user-facing changed, except everything. merging before anyone notices. ship it!";

// --- validate: gate rules for entry.txt (1-140 chars, one line, not only whitespace) ---
function countChars(text: string): number {
  return [...text].length;
}

function hasNoEdgeWhitespace(text: string): boolean {
  return text === text.trim();
}

function isSingleLine(text: string): boolean {
  return !text.includes("\n") && !text.includes("\r");
}

function mentionsDiffStats(text: string): boolean {
  return text.includes("214 files") && text.includes("+3,812/-3,809");
}

function validate(text: string): void {
  const chars = countChars(text);
  if (chars < 1 || chars > 140) {
    throw new Error(`entry must be 1-140 chars, got ${chars}`);
  }
  if (text.trim().length === 0) throw new Error("entry must not be only whitespace");
  if (!hasNoEdgeWhitespace(text)) {
    throw new Error("entry must not start or end with whitespace");
  }
  if (!isSingleLine(text)) throw new Error("entry must be a single line");
  if (!mentionsDiffStats(text)) {
    throw new Error("entry must mention the 214 files and the +3,812/-3,809 diff stats");
  }
}

// --- build: the entry text is the constant, unchanged ---
const entry = TEXT;

// --- validate ---
validate(entry);

// --- write: to $OUTPUT_DIR/entry.txt (default /output), never deleting the dir ---
const outDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const target = join(outDir, "entry.txt");
rmSync(target, { force: true });
writeFileSync(target, entry, "utf8");

// --- verify: read back and check byte-identical ---
const back = readFileSync(target, "utf8");
if (back !== entry) throw new Error("entry.txt does not match TEXT");
console.log(
  `wrote ${target}: ${countChars(entry)} chars, ` +
    `${Buffer.byteLength(entry, "utf8")} bytes, one line, ` +
    `214 files, +3,812/-3,809 lines`,
);
