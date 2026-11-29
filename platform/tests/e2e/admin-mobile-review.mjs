// Run: pnpm e2e --mobile-review
//
// Every admin screen as a phone sees it: a real mobile context (touch, a
// device pixel ratio, the mobile viewport rules), not a narrow desktop window.
// The ux review resizes one desktop page, which misses the things that only
// go wrong on a phone: inputs that zoom the page because their text is under
// 16px, buttons too small for a thumb, and anything wider than the screen.
//
// Looks, never clicks. Writes are blocked the same way the ux review blocks
// them, because this runs against live records unless E2E_DATABASE_URL is set.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.BASE_URL;
if (!base || !process.env.ADMIN_TOKEN)
  throw Error('Use scripts/run-e2e.mjs --mobile-review');
const output = 'work/admin-mobile-review';
mkdirSync(output, { recursive: true });

const routes = [
  '',
  'money',
  'pipeline',
  'projects',
  'workspaces',
  'prospects',
  'assessment',
  'assessment/client',
  'operations',
  'templates',
  'support',
  'support/knowledge',
  'email',
  'content',
  'social',
  'studio',
  'approvals',
  'products',
  'waitlist',
  'feedback',
  'demos',
  'settings',
  'agents',
  'audit',
];
const only = process.env.ROUTES?.split(',');

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await context.addCookies([
  {
    name: 'aksen_admin',
    value: process.env.ADMIN_TOKEN,
    url: base,
    httpOnly: true,
    sameSite: 'Lax',
  },
]);
await context.route('**/api/**', (route) =>
  ['GET', 'HEAD'].includes(route.request().method())
    ? route.continue()
    : route.abort(),
);
const page = await context.newPage();
const results = [];

try {
  for (const route of only ?? routes) {
    const errors = [];
    const onError = (e) => errors.push(e.message);
    page.on('pageerror', onError);
    const response = await page.goto(
      `${base}/admin${route ? `/${route}` : ''}`,
      {
        waitUntil: 'networkidle',
        timeout: 90000,
      },
    );
    if (new URL(page.url()).pathname === '/login')
      throw Error('Session did not resolve');
    const sample = await page.evaluate(() => {
      const width = innerWidth;
      const visible = (e) => {
        const r = e.getBoundingClientRect();
        const s = getComputedStyle(e);
        return (
          r.width > 0 &&
          r.height > 0 &&
          s.visibility !== 'hidden' &&
          s.display !== 'none'
        );
      };
      // Only the outermost offender: a wide table makes every cell inside it
      // wide too, and listing those hides which element needs fixing.
      const wide = [...document.querySelectorAll('main *')].filter((e) => {
        if (!visible(e) || getComputedStyle(e).position === 'fixed')
          return false;
        const r = e.getBoundingClientRect();
        if (r.right <= width + 2) return false;
        for (
          let p = e.parentElement;
          p && p !== document.body;
          p = p.parentElement
        ) {
          const o = getComputedStyle(p).overflowX;
          if (o === 'auto' || o === 'scroll' || o === 'hidden') return false;
        }
        return !(
          e.parentElement &&
          e.parentElement.getBoundingClientRect().right > width + 2
        );
      });
      const label = (e) =>
        `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
      const small = [
        ...document.querySelectorAll(
          'a[href], button, [role="button"], select, summary',
        ),
      ]
        .filter(visible)
        // A link inside a sentence is sized by the sentence; WCAG exempts it,
        // and padding it out would break the line it sits in.
        .filter((e) => getComputedStyle(e).display !== 'inline')
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.height < 36 && r.width < 200;
        });
      const zoomy = [
        ...document.querySelectorAll(
          'input:not([type=checkbox]):not([type=radio]):not([type=hidden]), select, textarea',
        ),
      ]
        .filter(visible)
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16);
      return {
        width,
        scroll: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        wide: wide
          .slice(0, 6)
          .map(
            (e) =>
              `${label(e)} → ${Math.round(e.getBoundingClientRect().right)}px`,
          ),
        smallTargets: small.length,
        smallSamples: [...new Set(small.slice(0, 40).map(label))].slice(0, 6),
        zoomingInputs: zoomy.length,
      };
    });
    await page.screenshot({
      path: `${output}/${route.replaceAll('/', '-') || 'today'}.png`,
      fullPage: false,
    });
    results.push({
      route: route || 'today',
      status: response.status(),
      errors,
      ...sample,
    });
    console.log(JSON.stringify(results.at(-1)));
    page.off('pageerror', onError);
  }

  // The phone chrome itself: both sheets open and close, the top bar steps
  // aside on a scroll down and returns on a scroll up, the tab bar stays.
  if (!only) {
    const checks = [];
    const check = (name, ok) => {
      checks.push({ name, ok });
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
    };
    await page.goto(`${base}/admin/pipeline`, { waitUntil: 'networkidle' });
    await page.tap('.admin-tabbar-add');
    await page.waitForTimeout(400);
    check(
      'Add opens a sheet',
      (await page.locator('dialog.admin-sheet[open]').count()) === 1,
    );
    await page.screenshot({ path: `${output}/sheet-add.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    check(
      'Escape closes it',
      (await page.locator('dialog.admin-sheet[open]').count()) === 0,
    );
    await page.tap('.admin-topbar-more');
    await page.waitForTimeout(400);
    check(
      'More opens a sheet',
      (await page.locator('dialog.admin-sheet[open]').count()) === 1,
    );
    await page.screenshot({ path: `${output}/sheet-more.png` });
    await page.mouse.click(195, 40); // the dimmed backdrop above the sheet
    await page.waitForTimeout(200);
    check(
      'Backdrop tap closes it',
      (await page.locator('dialog.admin-sheet[open]').count()) === 0,
    );
    await page.tap('.admin-tabbar-add');
    await page.waitForTimeout(300);
    await page.tap('dialog.admin-sheet[open] a[href="/admin/pipeline#add"]');
    await page.waitForTimeout(400);
    check(
      'Add an enquiry on Sales switches to the form',
      (await page.locator('#admin-tab-add[aria-selected="true"]').count()) ===
        1,
    );
    await page.screenshot({ path: `${output}/quick-add-enquiry.png` });
    await page.goto(`${base}/admin/audit`, { waitUntil: 'networkidle' });
    // The scroll listener exists only after hydration, which the dev server
    // can finish after networkidle. The chrome marks itself shown once it is
    // listening, so wait for that rather than for a guessed delay.
    await page.waitForFunction(
      () => document.documentElement.dataset.chrome === 'shown',
    );
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(500);
    check(
      'Scrolling down hides the top bar',
      await page.evaluate(
        () => document.documentElement.dataset.chrome === 'hidden',
      ),
    );
    await page.mouse.wheel(0, -200);
    await page.waitForTimeout(500);
    check(
      'Scrolling up brings it back',
      await page.evaluate(
        () => document.documentElement.dataset.chrome === 'shown',
      ),
    );
    check(
      'Tab bar stays visible',
      await page.locator('.admin-tabbar').isVisible(),
    );
    await page.screenshot({ path: `${output}/scrolled.png` });
    if (checks.some((c) => !c.ok)) process.exitCode = 1;
  }
} finally {
  writeFileSync(`${output}/survey.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
if (
  results.some(
    (r) => r.status !== 200 || r.errors.length || r.scroll > r.width + 1,
  )
)
  process.exitCode = 1;
