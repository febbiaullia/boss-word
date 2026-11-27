// One Word for the Boss
// make.fun bounty: u-swift-badger-44-one-word-for-the-boss-6b48c735
//
// The entry is a single word describing a boss, at most 30 characters,
// stored as a constant in this program. Running the program writes the
// word into the harness output directory as entry.txt, then reads the
// copy back and checks it against the original byte for byte, so the
// two graded runs always produce identical output. No network is used
// and nothing is read from outside this repository: the word is the
// deliverable.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The word: one word, no spaces, and it has to land on its own. A
// seagull manager flies in, makes a lot of noise, leaves a mess on
// everyone's desk, and flies off again — every office has one.
const WORD = "Seagull";

// The gate allows 1 to 30 characters of UTF-8 text, not only whitespace.
const MIN_CHARS = 1;
const MAX_CHARS = 30;

// The harness sets MAKEFUN_OUTPUT_DIR; without it, write to /output.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

// Count characters as code points, so the check matches the gate.
function charCount(text: string): number {
  return [...text].length;
}

// Check the word before writing it: the length the gate allows, not
// only whitespace, no leading or trailing whitespace, and a single
// word with no spaces, so a broken word is refused instead of being
// submitted.
function checkWord(word: string): void {
  const count = charCount(word);
  if (count < MIN_CHARS || count > MAX_CHARS) {
    fail(`word is ${count} characters, outside ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (word.trim().length === 0) {
    fail("word is only whitespace");
  }
  if (word !== word.trim()) {
    fail("word has leading or trailing whitespace");
  }
  if (/\s/.test(word)) {
    fail("word contains whitespace; the entry must be a single word");
  }
  // A word needs at least one letter, and no control characters, so
  // punctuation-only or invisible entries never reach the judge.
  if (!/\p{L}/u.test(word)) {
    fail("word contains no letter");
  }
  if (/[\u0000-\u001F\u007F]/u.test(word)) {
    fail("word contains a control character");
  }
}

checkWord(WORD);
mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, WORD, "utf8");

// Read the copy back and compare it with the original, so a truncated
// or altered write is caught here rather than at grading time.
const written = readFileSync(outputPath, "utf8");
if (written !== WORD) {
  fail("written entry.txt does not match the word byte for byte");
}

console.log(`entry.txt written: ${WORD} (${charCount(WORD)} characters)`);
