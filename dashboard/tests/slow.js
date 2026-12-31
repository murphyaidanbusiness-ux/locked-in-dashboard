// Loaded only on GitHub, whose machine has no graphics card: drops the glass blur, which takes seconds a frame there,
// and gives every wait four times as long. What the tests check stays the same. Runs on a normal machine keep the blur.
const { createRequire } = require("module");
const { chromium } = createRequire(__filename)("playwright");
const launch = chromium.launch.bind(chromium);
const css = "*,*::before,*::after{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}";
const page = async (p) => {
  const set = p.setDefaultTimeout.bind(p);
  p.setDefaultTimeout = (ms) => set(ms * 4);
  set(120000);
  await p.addInitScript((css) => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); }), css);
  return p;
};
const pages = (o) => { const make = o.newPage.bind(o); o.newPage = async (...a) => page(await make(...a)); return o; };
chromium.launch = async (...a) => {
  const b = pages(await launch(...a)), ctx = b.newContext.bind(b);
  b.newContext = async (...c) => pages(await ctx(...c));
  return b;
};
