const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const PORT = 4175;
const URL = `http://127.0.0.1:${PORT}/`;
const frontendDir = path.resolve(__dirname, "..");
const outDir = path.join(frontendDir, "dist/screenshots");
const viteBin = path.join(frontendDir, "node_modules/vite/bin/vite.js");

const SCREEN_NAMES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "gstin", label: "GSTIN Validator" },
  { key: "invoice", label: "GST Invoice" },
  { key: "sdr", label: "Daily Report" },
  { key: "attendance", label: "Crew Attendance" },
  { key: "payments", label: "UPI Payments" },
  { key: "milestones", label: "Milestones" },
  { key: "roles", label: "Roles & Access" },
];

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  fs.mkdirSync(outDir, { recursive: true });

  const server = spawn(
    process.execPath,
    [viteBin, "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { cwd: frontendDir, stdio: "ignore" }
  );

  let browser;
  try {
    await waitForServer(URL);
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForSelector("aside nav button", { timeout: 15000 });

    const navButtons = page.locator("aside nav button");
    const count = await navButtons.count();

    for (let i = 0; i < Math.min(count, SCREEN_NAMES.length); i++) {
      const screen = SCREEN_NAMES[i];
      await navButtons.nth(i).click();
      await page.waitForTimeout(250);
      const filePath = path.join(outDir, `${screen.key}.png`);
      await page.screenshot({ path: filePath, fullPage: true });
      console.log(`📸 Saved: dist/screenshots/${screen.key}.png (${screen.label})`);
    }

    console.log(`✅ Captured ${Math.min(count, SCREEN_NAMES.length)} screenshots to ${outDir}`);
  } finally {
    if (browser) await browser.close();
    server.kill("SIGKILL");
    server.unref();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(`❌ Screenshot capture failed: ${err.message}`);
    process.exit(1);
  });
