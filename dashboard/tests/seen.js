// Loaded before every test but opening.cjs: the opening has already played, and anyone new presses
// "Skip, use the original setup", so neither is in the way. setup.cjs tests the interview itself and asks for it with KEEP.
const { chromium } = require("playwright");
const launch = chromium.launch.bind(chromium);
chromium.launch = async (o) => {
  const b = await launch(o), make = b.newContext.bind(b);
  b.newContext = async (c) => { const x = await make(c); await x.addInitScript(() => { try { sessionStorage.setItem("lockedinin", 1) } catch {} });
    if (!process.env.KEEP_INTERVIEW) await x.addInitScript(() => new MutationObserver(() => document.querySelector("[data-iskip]")?.click()).observe(document, { childList: true, subtree: true })); return x; };
  return b;
};
