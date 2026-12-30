// Renders every [data-name] block of cards.html to PNG, once per theme.
// Usage: PLAYWRIGHT=/path/to/playwright-core node build.js <out-dir>
const path = require("path");
const { chromium } = require(process.env.PLAYWRIGHT || "playwright-core");

(async () => {
  const out = process.argv[2] || path.join(__dirname, "out");
  let b;
  try { b = await chromium.launch(); } catch (e) { b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" }); }
  const p = await b.newPage({ viewport: { width: 846, height: 900 }, deviceScaleFactor: 2 });
  await p.goto("file://" + path.join(__dirname, "cards.html"));
  for (const t of ["dark", "light"]) {
    await p.evaluate((t) => window.setTheme(t), t);
    await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]));
    await p.waitForTimeout(600);
    for (const el of await p.$$("[data-name]")) {
      const name = await el.getAttribute("data-name");
      await el.screenshot({ path: path.join(out, `${name}-${t}.png`), omitBackground: true });
    }
    await p.screenshot({ path: path.join(out, `_sheet-${t}.png`), fullPage: true, omitBackground: false });
  }
  await b.close();
})();
