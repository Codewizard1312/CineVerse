import { chromium } from "@playwright/test";
import path from "node:path";

const BASE = process.env.CAPTURE_URL || "http://127.0.0.1:3000";
const OUT = path.resolve("docs/screenshots");

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  const consoleErrors = [];
  page.on("pageerror", (e) => consoleErrors.push(`PAGEERROR: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(`CONSOLE: ${m.text()}`); });

  // 1. Desktop Homepage
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  const broken = await page.evaluate(() =>
    Array.from(document.querySelectorAll("img")).filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)
  );
  console.log("HOME_BROKEN_IMGS:", broken.length, broken.slice(0, 5));
  await page.screenshot({ path: path.join(OUT, "desktop-homepage.png"), fullPage: false });

  // Scroll down slightly to capture rows too
  await page.evaluate(() => window.scrollTo(0, 720));
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, "catalogue-rows.png"), fullPage: false });

  // 2. Movie Details
  await page.goto(`${BASE}/title/tears-of-steel`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "movie-details.png"), fullPage: false });

  // 3. Video Player
  await page.goto(`${BASE}/watch/tears-of-steel`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(OUT, "video-player.png"), fullPage: false });

  // 4. Recommendations (with real Recharts evaluation benchmark!)
  await page.goto(`${BASE}/recommendations`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(OUT, "recommendations.png"), fullPage: true });

  // 5. User Analytics
  await page.goto(`${BASE}/analytics`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, "user-analytics.png"), fullPage: false });

  // 6. Profiles
  await page.goto(`${BASE}/profiles`, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, "profiles.png"), fullPage: false });

  // 7. Sign in as Demo Admin -> capture Admin Dashboard
  await page.goto(`${BASE}/login`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: /Demo Admin/i }).click();
  await page.waitForURL("**/admin", { timeout: 10000 });
  await page.waitForLoadState("networkidle");
  await page.getByText("Platform Overview").waitFor({ timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, "admin-dashboard.png"), fullPage: false });

  // 8. Mobile Homepage (390x844)
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  await mPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await mPage.waitForTimeout(700);
  const mobileOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  console.log("MOBILE_OVERFLOW:", mobileOverflow);
  await mPage.screenshot({ path: path.join(OUT, "mobile-homepage.png"), fullPage: false });

  await browser.close();
  console.log("CAPTURE_DONE errors=", consoleErrors.length);
  if (consoleErrors.length) console.log(consoleErrors.slice(0, 10));
}

main().catch((e) => { console.error(e); process.exit(1); });
