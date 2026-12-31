// Runs every test, a few at a time. Fails if one stops, says BAD/FAIL/STOPPED, or saw a page error.
// Needs Playwright. One test: node dashboard/tests/run.mjs calendar
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL(".", import.meta.url));
mkdirSync(here + "../shots", { recursive: true });
const only = process.argv.slice(2);
const todo = readdirSync(here).filter((f) => f.endsWith(".cjs") && (!only.length || only.includes(f.slice(0, -4))));
if (!todo.length) { console.error("No test by that name."); process.exit(1); }
const wrong = /^(BAD|FAIL|STOPPED)\b|\berrors:? ?\[\s*['"]|\bbad:? [1-9]|\b[1-9]\d* (bad|BAD)\b|problems [1-9]|^\[\s*['"]/m;
let bad = 0;
const slow = [];
const one = (f, last) => new Promise((done) => {
  let out = "";
  const p = spawn(process.execPath, [...(f === "opening.cjs" ? [] : ["-r", here + "seen.js"]), ...(process.env.CI ? ["-r", here + "slow.js"] : []), here + f], { env: { ...process.env, ...(f === "setup.cjs" ? { KEEP_INTERVIEW: "1" } : {}) } }), t = setTimeout(() => p.kill(), process.env.CI ? (f === "opening.cjs" ? 480000 : 240000) : 120000);
  p.stdout.on("data", (d) => (out += d)); p.stderr.on("data", (d) => (out += d));
  p.on("close", (code) => {
    clearTimeout(t);
    const fail = code !== 0 || !out.trim() || wrong.test(out);
    // A busy machine makes clicks time out, so a failure gets one more go on its own. Failing twice is a real failure.
    if (fail && !last) slow.push(f);
    else if (fail) bad++;
    console.log(fail ? `${last ? "FAIL " : "again"} ${f}\n${out.trim()}` : `ok    ${f}${last ? " (second try, alone)" : ""}`);
    done();
  });
});
const line = async () => { for (let f; (f = todo.shift()); ) await one(f); };
await Promise.all(process.env.CI ? [line()] : [line(), line(), line()]); // GitHub's machine is slow: one at a time
for (const f of slow) await one(f, true);
console.log(bad ? `${bad} failed` : "All passed");
process.exit(bad ? 1 : 0);
