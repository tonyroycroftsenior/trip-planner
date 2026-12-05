import { chromium } from "playwright";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
p.on("pageerror", e => console.log("PAGEERROR", e.message));
p.on("console", m => { if (m.type() === "error") console.log("CONSOLE", m.text()); });
p.on("requestfailed", r => console.log("FAILED", r.url().slice(0, 140), r.failure() && r.failure().errorText));
await p.goto("http://localhost:8000/index.html");
await p.waitForFunction(() => { const n = document.getElementById("now-card"); return n && !n.hidden && n.innerHTML.length > 100; }, null, { timeout: 150000 }).catch(() => console.log("now-card timeout"));
await p.waitForTimeout(4000);
await p.screenshot({ path: "out/1-home.png", fullPage: true });
for (const t of ["plan", "runs", "crew", "settings", "about"]) {
  await p.click(`[data-tab="${t}"]`); await p.waitForTimeout(1500);
  await p.screenshot({ path: `out/2-${t}.png`, fullPage: true });
}
await p.click('[data-tab="home"]'); await p.waitForTimeout(1000);
await p.click(".wind-dial", { timeout: 5000 }).catch(() => console.log("no dial")); await p.waitForTimeout(3000);
await p.screenshot({ path: "out/3-wind-sheet.png" });
await p.click('#sheet [data-hist]:nth-child(2)', { timeout: 5000 }).catch(() => console.log("no hist btn")); await p.waitForTimeout(3000);
await p.screenshot({ path: "out/4-wind-today.png" });
await p.click("#sheet-close", { timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500);
await p.click(".readouts", { timeout: 5000 }).catch(() => console.log("no readouts")); await p.waitForTimeout(3000);
await p.screenshot({ path: "out/5-waves-sheet.png" });
await b.close();
