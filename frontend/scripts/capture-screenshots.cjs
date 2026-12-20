const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });

  const screens = [
    { name: 'dashboard', url: 'http://localhost:5173/', desc: 'Project Dashboard (US-8.1)' },
    { name: 'gstin', url: 'http://localhost:5173/#gstin', desc: 'GSTIN Validator (US-1.2)' },
    { name: 'invoice', url: 'http://localhost:5173/#invoice', desc: 'GST Invoice Generation (US-1.1)' },
    { name: 'sdr', url: 'http://localhost:5173/#sdr', desc: 'Mobile SDR Form (US-2.1)' },
    { name: 'attendance', url: 'http://localhost:5173/#attendance', desc: 'Crew Attendance (US-3.1/US-3.2)' },
    { name: 'payments', url: 'http://localhost:5173/#payments', desc: 'UPI Payments (US-6.3)' },
    { name: 'milestones', url: 'http://localhost:5173/#milestones', desc: 'Milestone Billing' },
    { name: 'roles', url: 'http://localhost:5173/#roles', desc: 'Role-Based Access (US-8.2)' },
  ];

  if (!fs.existsSync('dist/screenshots')) {
    fs.mkdirSync('dist/screenshots', { recursive: true });
  }

  for (const screen of screens) {
    await page.goto(screen.url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `dist/screenshots/${screen.name}.png`, fullPage: true });
    console.log(`Screenshot saved: dist/screenshots/${screen.name}.png - ${screen.desc}`);
  }

  await browser.close();
  console.log('All screenshots captured.');
})();
