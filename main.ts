import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Status update: I've moved into the fridge. The leftovers treat me better than you ever did.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function validate(line: string): void {
  if (line.trim().length === 0) {
    fail("line must not be blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be exactly one line");
  }
  if (line.length < 1 || line.length > 120) {
    fail(`line must be 1-120 chars, got ${line.length}`);
  }
  for (const ch of line) {
    if (ch.charCodeAt(0) < 0x20 && ch !== "\t") {
      fail("line must not contain control characters");
    }
  }
}

validate(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE + "\n", "utf8");

// Read-back guard: what landed on disk must be byte-identical to what we wrote.
const expected = Buffer.from(LINE + "\n", "utf8");
const actual = readFileSync(outPath);
if (!actual.equals(expected)) {
  fail("read-back mismatch: entry.txt on disk differs from the written line");
}
console.log(`wrote ${outPath} (${LINE.length} chars)`);
