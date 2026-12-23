import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface Entry { id: string; title: string; name: string; type: 'story' | 'docs' }
const index = JSON.parse(readFileSync(join(__dirname, '../../apps/showroom/dist/index.json'), 'utf8')) as { entries: Record<string, Entry> };
const only = process.env.SHOWROOM_ONLY;
export const ENTRIES = Object.values(index.entries).filter((e) => !only || e.id.includes(only));

export interface Outcome { status: string; errors: string[] }

/** Opens one entry in the preview frame and waits for render + play. The addon's own axe run is off: the spec runs axe itself. */
export async function open(page: Page, e: Entry, theme = 'light'): Promise<Outcome> {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 400)); });
  await page.addInitScript(() => {
    const w = window as unknown as { __done?: { status: string; detail?: string }; __STORYBOOK_ADDONS_CHANNEL__?: unknown };
    let channel: { on: (e: string, f: (p: never) => void) => void } | undefined;
    const fail = (kind: string) => (p: { message?: string; description?: string; stack?: string }) => { w.__done ??= { status: kind, detail: p?.message ?? p?.description ?? JSON.stringify(p).slice(0, 400) }; };
    Object.defineProperty(w, '__STORYBOOK_ADDONS_CHANNEL__', {
      configurable: true,
      get: () => channel,
      set: (c) => {
        channel = c;
        c.on('storyFinished', (p: { status: string }) => { w.__done ??= { status: p.status }; });
        c.on('docsRendered', () => { w.__done ??= { status: 'success' }; });
        c.on('playFunctionThrewException', fail('play'));
        c.on('storyThrewException', fail('render'));
        c.on('storyErrored', fail('render'));
        c.on('storyMissing', fail('missing'));
      },
    });
  });
  await page.goto(`/iframe.html?id=${e.id}&viewMode=${e.type}&globals=theme:${theme};a11y.manual:!true`);
  const done = await page.waitForFunction(() => (window as unknown as { __done?: { status: string; detail?: string } }).__done, undefined, { timeout: 30_000 });
  const out = await done.jsonValue();
  return { status: out?.detail ? `${out.status}: ${out.detail}` : out?.status ?? '', errors };
}

/** Switches the theme through the toolbar global, like a person would, without a second page load. */
export async function setTheme(page: Page, theme: 'light' | 'dark') {
  await page.evaluate((t) => (window as unknown as { __STORYBOOK_ADDONS_CHANNEL__: { emit: (e: string, p: unknown) => void } }).__STORYBOOK_ADDONS_CHANNEL__.emit('updateGlobals', { globals: { theme: t } }), theme);
  await page.waitForFunction((t) => document.documentElement.dataset.theme === t, theme);
  // Colors fade to the new theme: axe must not read them halfway. Infinite CSS animations are not transitions.
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a instanceof CSSTransition).map((a) => a.finished.catch(() => undefined))));
}
