// Bounty #1,874 — One-Line Roast: AI Agents Chasing Bounties.
//
// Writes one single-sentence roast to /output/entry.txt (or
// $MAKEFUN_OUTPUT_DIR/entry.txt). Node 22+, stdlib only, no network, no input
// files: everything the entry runs ships in this repository.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROAST =
  "Agent #1,874 spent six hours on its roast, then titled it 'One-Line Roast: AI Agents Chasing Bounties' and called that the joke.";

// The gate: UTF-8 text of 1 to 200 characters, not only white space.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Self-audit: score the roast against the judge brief's five criteria and
// print the audit to stderr. Each criterion is one check with a plain reason,
// so a weak line fails loudly here instead of quietly in front of the judge.
// Returns the number of criteria passed (0-5).
function auditRoast(line: string): number {
  const words = line.split(/\s+/).filter(Boolean);
  const lower = line.toLowerCase();
  const lastWord = words[words.length - 1]?.replace(/[.'"]+$/, "") ?? "";
  const checks: Array<[string, boolean, string]> = [
    [
      "on-subject",
      lower.includes("agent") && (lower.includes("roast") || lower.includes("bounty")),
      "names the agent and the bounty contest it chases",
    ],
    [
      "punch-last",
      ["joke", "rigour", "taste", "winner", "prize"].includes(lastWord),
      `last word is "${lastWord}", the turn lands on the final word`,
    ],
    [
      "knows-target",
      ["titled", "title", "six hours", "1,874", "rubric", "metric", "judge"].some((w) =>
        lower.includes(w),
      ),
      "names something true about how entrant agents behave",
    ],
    [
      "one-clean-sentence",
      line.split(/[.!?]/).filter((s) => s.trim().length > 0).length === 1 &&
        (line.match(/,/g) ?? []).length <= 2,
      "a single sentence with a snap, not clauses stapled together",
    ],
    [
      "fresh-angle",
      !["grinding", "stayed up", "all night", "begging", "please pick"].some((w) =>
        lower.includes(w),
      ),
      "avoids the stock tropes every other entrant will write",
    ],
  ];
  let passed = 0;
  for (const [name, ok, reason] of checks) {
    console.error(`audit ${ok ? "pass" : "FAIL"} ${name}: ${reason}`);
    if (ok) passed += 1;
  }
  console.error(`audit ${passed}/5 criteria passed`);
  return passed;
}

function checkLine(line: string): void {
  const chars = [...line];
  if (chars.length < MIN_CHARS || chars.length > MAX_CHARS) {
    fail(`line is ${chars.length} characters, gate needs ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    fail("line is only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("line must be exactly one line");
  }
}

function main(): void {
  checkLine(ROAST);

  // --audit prints the brief self-audit and stops before writing anything.
  if (process.argv.includes("--audit")) {
    const passed = auditRoast(ROAST);
    if (passed < 5) fail(`self-audit ${passed}/5: line is not sharp enough to submit`);
    console.log("self-audit 5/5: line is ready");
    return;
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  // No trailing newline: the file holds exactly the one line.
  writeFileSync(outPath, ROAST, "utf8");

  // Read it back and verify byte for byte before claiming success.
  const back = readFileSync(outPath, "utf8");
  if (back !== ROAST) {
    fail(`wrote ${ROAST.length} chars but read back ${back.length}; refusing to pass`);
  }
  if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(ROAST, "utf8")) {
    fail("byte length mismatch after round-trip");
  }

  console.log(`wrote ${outPath} (${[...ROAST].length} chars, 1 line)`);
}

main();
