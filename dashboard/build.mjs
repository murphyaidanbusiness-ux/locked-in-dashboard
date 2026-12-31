// Puts src/ and assets/ together in dist/, which is exactly what the artifact serves.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const r = (f) => readFileSync(at("src/" + f), "utf8").replace(/\r\n/g, "\n");
const note = "<!-- Claude: to log or plan from a chat, do not edit this page. Read the db document guide/claude, then write the day documents with db_write. -->";
rmSync(at("dist"), { recursive: true, force: true });
mkdirSync(at("dist"));
cpSync(at("assets"), at("dist"), { recursive: true });
// Shown read only in the Brain. JSON inside a script, so < is written as an escape.
const files = [["c-dash", "What the dashboard does", "GUIDE.md"]].map(([id, n, f]) => [id, n, readFileSync(at("../" + f), "utf8").replace(/\r\n/g, "\n")]);
const brf = `const BRF=${JSON.stringify(files).replace(/</g, "\\u003c")};\n`;
const libs = ["widgets2.js", "body.js", "learn.js", "games.js"].map((f) => `<script src="${f}"></script>`).join("");
writeFileSync(at("dist/index.html"), `${r("head.html")}<style>\n${r("s.css")}</style></head><body data-bg="twilight">${note}${r("body.html")}${libs}<script>{${brf}${["a.js", "lift.js", "fit.js", "cal.js", "mind.js", "bank.js", "brain.js", "setup.js", "intro.js", "z.js"].map(r).join("")}}</script></body></html>`);
console.log("Built dashboard/dist");
