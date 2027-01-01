const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");

const PORT = 4174;
const URL = `http://127.0.0.1:${PORT}/`;
const frontendDir = path.resolve(__dirname, "..");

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
  const server = spawn(
    "npx",
    ["vite", "preview", "--host", "127.0.0.1", "--port", String(PORT), "--strictPort"],
    { cwd: frontendDir, stdio: "pipe" }
  );

  let browser;
  try {
    await waitForServer(URL);
    browser = await chromium.launch({ headless: true });

    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const pageErrors = [];
    page.on("pageerror", (e) => pageErrors.push(e.message));
    await page.goto(URL, { waitUntil: "networkidle" });

    // Measure desktop metrics across all theme modes
    const audit = await page.evaluate(() => {
      function parseRgb(str) {
        const m = str && str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return null;
        return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
      }
      function lum({ r, g, b }) {
        const a = [r, g, b].map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
      }
      function contrast(fg, bg) {
        const l1 = lum(fg);
        const l2 = lum(bg);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }
      function getEffectiveBg(el) {
        let cur = el;
        while (cur && cur !== document.documentElement) {
          const bg = parseRgb(getComputedStyle(cur).backgroundColor);
          if (bg && bg.a >= 0.85) return bg;
          cur = cur.parentElement;
        }
        return parseRgb(getComputedStyle(document.body).backgroundColor) || { r: 241, g: 245, b: 249, a: 1 };
      }

      // 1. Emoji-as-icon check
      const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
      const emojiMatches = [];
      document.querySelectorAll("button, nav, aside, header, label, span").forEach((el) => {
        const direct = [...el.childNodes]
          .filter((n) => n.nodeType === 3)
          .map((n) => n.textContent.trim())
          .join("");
        if (direct && emojiRegex.test(direct)) emojiMatches.push(direct.slice(0, 24));
      });

      // 2. SVG icon count
      const svgCount = document.querySelectorAll("svg").length;

      // 3. Sub-12px text elements
      let sub12Count = 0;
      document.querySelectorAll("body *").forEach((el) => {
        if (el.children.length === 0 && el.textContent.trim()) {
          const cs = getComputedStyle(el);
          if (cs.display === "none" || cs.visibility === "hidden") return;
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          if (parseFloat(cs.fontSize) < 12) sub12Count++;
        }
      });

      // 4. Unlabeled interactive elements
      let unlabeledControls = 0;
      document.querySelectorAll("button, input, select, textarea, a").forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const label =
          el.getAttribute("aria-label") ||
          el.getAttribute("aria-labelledby") ||
          el.textContent.trim() ||
          (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent.trim());
        if (!label) unlabeledControls++;
      });

      // 5. Contrast check (light mode)
      let contrastFailures = 0;
      document.querySelectorAll("button, a, p, h1, h2, h3, label, th, td, span").forEach((el) => {
        if (el.children.length > 0) return;
        if (!el.textContent.trim()) return;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const fg = parseRgb(cs.color);
        const bg = getEffectiveBg(el);
        if (!fg || !bg) return;
        const ratio = contrast(fg, bg);
        const size = parseFloat(cs.fontSize);
        const weight = parseInt(cs.fontWeight, 10) || 400;
        const isLarge = size >= 24 || (size >= 18.66 && weight >= 700);
        const threshold = isLarge ? 3.0 : 4.5;
        if (ratio < threshold) contrastFailures++;
      });

      // 6. Reduced motion check
      let hasReducedMotion = false;
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules || []) {
            if (rule.cssText && rule.cssText.includes("prefers-reduced-motion")) {
              hasReducedMotion = true;
            }
          }
        } catch {
          // ignore cross-origin sheets
        }
      }

      // 7. Focus-visible CSS check
      let hasFocusVisible = false;
      for (const sheet of document.styleSheets) {
        try {
          for (const rule of sheet.cssRules || []) {
            if (rule.cssText && rule.cssText.includes(":focus-visible")) {
              hasFocusVisible = true;
            }
          }
        } catch {
          // ignore
        }
      }

      return {
        emojiAsIconCount: emojiMatches.length,
        emojiSample: emojiMatches.slice(0, 6),
        svgIconCount: svgCount,
        sub12TextCount: sub12Count,
        unlabeledControls,
        contrastFailuresLight: contrastFailures,
        hasReducedMotion,
        hasFocusVisible,
      };
    });

    // Check dark mode contrast too
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
    await page.waitForTimeout(100);
    const darkContrastFailures = await page.evaluate(() => {
      function parseRgb(str) {
        const m = str && str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        if (!m) return null;
        return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
      }
      function lum({ r, g, b }) {
        const a = [r, g, b].map((v) => {
          v /= 255;
          return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
      }
      function contrast(fg, bg) {
        const l1 = lum(fg);
        const l2 = lum(bg);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      }
      function getEffectiveBg(el) {
        let cur = el;
        while (cur && cur !== document.documentElement) {
          const bg = parseRgb(getComputedStyle(cur).backgroundColor);
          if (bg && bg.a >= 0.85) return bg;
          cur = cur.parentElement;
        }
        return parseRgb(getComputedStyle(document.body).backgroundColor) || { r: 11, g: 18, b: 32, a: 1 };
      }
      let fails = 0;
      document.querySelectorAll("button, a, p, h1, h2, h3, label, th, td, span").forEach((el) => {
        if (el.children.length > 0 || !el.textContent.trim()) return;
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const fg = parseRgb(cs.color);
        const bg = getEffectiveBg(el);
        if (!fg || !bg) return;
        const ratio = contrast(fg, bg);
        const size = parseFloat(cs.fontSize);
        const weight = parseInt(cs.fontWeight, 10) || 400;
        const threshold = size >= 24 || (size >= 18.66 && weight >= 700) ? 3.0 : 4.5;
        if (ratio < threshold) fails++;
      });
      return fails;
    });

    // Responsive overflow & mobile touch targets (375, 768, 1024, 1440)
    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    const responsive = {};
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 812 });
      await page.waitForTimeout(80);
      responsive[width] = await page.evaluate(() => ({
        overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
    }

    // Mobile 375px tap target check (< 44px height)
    await page.setViewportSize({ width: 375, height: 812 });
    const smallTouchTargets = await page.evaluate(() => {
      let count = 0;
      document.querySelectorAll("button, a, input, select").forEach((el) => {
        const cs = getComputedStyle(el);
        if (cs.display === "none" || cs.visibility === "hidden") return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.height < 44) count++;
      });
      return count;
    });

    // Composite score (0-100)
    let score = 100;
    score -= Math.min(20, audit.emojiAsIconCount * 2);
    score -= Math.min(20, audit.contrastFailuresLight * 2);
    score -= Math.min(15, darkContrastFailures * 2);
    score -= Math.min(15, smallTouchTargets * 2);
    score -= Math.min(10, audit.sub12TextCount * 2);
    score -= Math.min(10, audit.unlabeledControls * 5);
    if (!audit.hasReducedMotion) score -= 5;
    if (!audit.hasFocusVisible) score -= 5;
    if (Object.values(responsive).some((v) => v.overflowX)) score -= 10;
    if (pageErrors.length > 0) score -= 20;
    score = Math.max(0, score);

    const report = {
      score,
      ...audit,
      contrastFailuresDark: darkContrastFailures,
      smallTouchTargetsMobile: smallTouchTargets,
      responsive,
      pageErrors: pageErrors.length,
    };

    console.log(JSON.stringify(report, null, 2));
  } finally {
    if (browser) await browser.close();
    server.kill("SIGTERM");
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
