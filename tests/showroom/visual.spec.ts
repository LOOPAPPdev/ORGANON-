import { expect, test } from '@playwright/test';
import { ENTRIES, open } from './stories';

// Local visual regression: pnpm showroom:visual [--update-snapshots]. Baselines are not versioned (fonts differ per machine).
for (const e of ENTRIES.filter((x) => x.type === 'story' && !/marquee|landing--polis/.test(x.id))) {
  test(e.id, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-12-23T12:00:00Z'));
    await open(page, e);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot(`${e.id}.png`, { animations: 'disabled', maxDiffPixelRatio: 0.002 });
  });
}
