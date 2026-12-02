// Invoked after Pages deployment, from a temporary folder containing playwright-core.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
try {
  const page = await browser.newPage();
  await page.goto(process.argv[2], { waitUntil: 'domcontentloaded' });
  const monitor = page.locator('[data-market-monitor]');
  await monitor.locator('[data-rate-status]').filter({ hasText: 'Latest observation in the daily feed' }).waitFor({ state: 'attached', timeout: 30000 });
  const observation = await monitor.locator('[data-rate-date]').getAttribute('datetime');
  const age = Date.now() - Date.parse(observation + 'T00:00:00Z');
  assert(age >= 0 && age <= 10 * 86400000, 'Treasury release is missing or stale');
  if (await monitor.getAttribute('data-index-feed')) {
    await monitor.locator('[data-index-status]').filter({hasText:'3 of 3 index tiles refreshed'}).waitFor({ state: 'attached' });
    for (const tile of await monitor.locator('[data-equity] time').all()) {
      const date = Date.parse(await tile.getAttribute('datetime') + 'T00:00:00Z');
      assert(Date.now() - date <= 10 * 86400000, 'Index close is stale');
    }
  } else {
    // Inspect only frames inside the watchlist. The page's fallback quotes cannot satisfy this test.
    const frameElement = await monitor.locator('[data-widget-slot] iframe').elementHandle();
    const watchlist = await frameElement.contentFrame();
    const names = [/\bGSPC\b|S\s*&\s*P\s*500/i, /\bIXIC\b|NASDAQ Composite/i, /\bHSI\b|Hang Seng/i];
    const seen = new Set();
    for (let attempt = 0; attempt < 20 && seen.size < names.length; attempt++) {
      const frames = [watchlist];
      for (const frame of frames) {
        frames.push(...frame.childFrames());
        const rows = await frame.locator('tr, [role="row"], li').allTextContents().catch(() => []);
        for (const row of rows) {
          if (!/\d[\d,]*\.\d+/.test(row) || !/[+−-]?\d+(?:\.\d+)?\s*%/.test(row)) continue;
          for (const name of names) if (name.test(row)) seen.add(name);
        }
      }
      if (seen.size < names.length) await page.waitForTimeout(1000);
    }
    assert.equal(seen.size, 3, 'The watchlist did not show a numeric level and percentage move for each of the three requested indices. Inspect the hosted monitor.');
  }
  console.log('Hosted equity quote rows and the daily Treasury release passed.');
} finally {
  await browser.close();
}
