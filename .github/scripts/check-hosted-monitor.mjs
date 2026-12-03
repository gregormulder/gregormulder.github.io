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
    assert.match(await monitor.innerText(), /Weekly index update/);
  }
  assert.equal(await monitor.locator('iframe').count(), 0, 'External widget replaced the native layout');
  for (const width of [390, 1440]) {
    await page.setViewportSize({width, height: 900});
    assert.equal(await monitor.locator('.quotes > .instrument:visible').count(), 4);
    assert.deepEqual(await monitor.locator('.quotes h3').allTextContents(),
      ['S&P 500', 'Nasdaq Composite', 'Hang Seng Index', 'US 10-year Treasury yield']);
    assert(await monitor.evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    for (const tile of await monitor.locator('[data-equity]').all()) {
      assert.match(await tile.locator('strong').innerText(), /^[\d,]+\.\d{2}$/);
      assert.match(await tile.locator('.move').innerText(), /^[+−-]?\d+\.\d{2}%$/);
      assert.match(await tile.locator('time').getAttribute('datetime'), /^\d{4}-\d{2}-\d{2}$/);
    }
  }
  console.log('Verified the native four-tile monitor on mobile and desktop and the current daily Treasury feed.');
} finally {
  await browser.close();
}
