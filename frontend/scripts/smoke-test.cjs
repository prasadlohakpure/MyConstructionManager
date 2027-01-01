const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");

const PORT = 4173;
const URL = `http://127.0.0.1:${PORT}/`;
const frontendDir = path.resolve(__dirname, "..");
const viteBin = path.join(frontendDir, "node_modules/vite/bin/vite.js");

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry until ready
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function run() {
  // Spawn vite directly (not via npx) so killing it never leaves orphaned child pipes on Linux CI
  const server = spawn(
    process.execPath,
    [viteBin, "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { cwd: frontendDir, stdio: "ignore" }
  );

  let browser;
  const pageErrors = [];
  const consoleErrors = [];

  try {
    await waitForServer(URL);
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const text = msg.text();
      // Ignore expected backend network errors when previewing frontend standalone
      if (
        text.includes("net::ERR_CONNECTION_REFUSED") ||
        text.includes("Failed to fetch") ||
        text.includes("fonts.googleapis.com")
      ) {
        return;
      }
      consoleErrors.push(text);
    });

    await page.goto(URL, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForSelector("aside nav button", { timeout: 15000 });

    const rootText = await page.evaluate(() => {
      const root = document.getElementById("root");
      return root ? root.innerText.trim() : "";
    });

    if (!rootText) {
      throw new Error("Root element #root rendered empty (blank page)");
    }

    // Click through every sidebar nav screen to catch per-screen runtime crashes
    const navButtons = page.locator("aside nav button");
    const count = await navButtons.count();
    if (count === 0) {
      throw new Error("No navigation buttons found in sidebar nav");
    }

    for (let i = 0; i < count; i++) {
      const label = (await navButtons.nth(i).innerText()).replace(/\s+/g, " ").trim();
      await navButtons.nth(i).click();
      await page.waitForTimeout(100);
      const text = await page.evaluate(
        () => document.getElementById("root")?.innerText.trim() || ""
      );
      if (!text) {
        throw new Error(`Screen "${label}" rendered empty #root`);
      }
      console.log(`✅ Screen rendered: ${label}`);
    }

    if (pageErrors.length > 0) {
      throw new Error(`Uncaught page errors:\n- ${pageErrors.join("\n- ")}`);
    }
    if (consoleErrors.length > 0) {
      throw new Error(`Console errors:\n- ${consoleErrors.join("\n- ")}`);
    }

    console.log(`✅ Smoke test passed: ${count} screens rendered with 0 errors`);
  } finally {
    if (browser) await browser.close();
    server.kill("SIGKILL");
    server.unref();
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(`❌ Smoke test failed: ${err.message}`);
    process.exit(1);
  });
