// Run: node tests/e2e/public-mobile-review.mjs   (dev server on BASE_URL)
//
// Every public page as a phone sees it, the companion to the admin mobile
// review. Writes each page's visible text next to its screenshot, so a copy
// review reads what a visitor reads rather than the source it was built from.
//
// Looks, never clicks: anything that is not a GET is blocked, so the enquiry
// form and the order demo cannot send anything during a run.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.BASE_URL || 'http://localhost:3000';
const output = 'work/public-mobile-review';
mkdirSync(output, { recursive: true });

const routes = (
  process.env.ROUTES ||
  '/,/see-it-work,/solutions,/pricing,/about,/blog,/agents,/agent-mapper,/business-agents,/changelog,/feedback,/order-demo,/support-demo,/workspace-demo,/privacy'
).split(',');

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
await context.route('**/*', (route) =>
  ['GET', 'HEAD'].includes(route.request().method())
    ? route.continue()
    : route.abort(),
);
const page = await context.newPage();
const results = [];

try {
  for (const route of routes) {
    const errors = [];
    const onError = (e) => errors.push(e.message);
    page.on('pageerror', onError);
    const response = await page.goto(base + route, {
      waitUntil: 'networkidle',
      timeout: 90000,
    });
    // Let entrance animations settle so screenshots and sizes are final.
    await page.waitForTimeout(1200);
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
      const label = (e) =>
        `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`;
      const wide = [...document.querySelectorAll('body *')].filter((e) => {
        if (!visible(e) || getComputedStyle(e).position === 'fixed')
          return false;
        if (e.getBoundingClientRect().right <= width + 2) return false;
        for (
          let p = e.parentElement;
          p && p !== document.body;
          p = p.parentElement
        ) {
          const o = getComputedStyle(p).overflowX;
          if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip')
            return false;
        }
        return !(
          e.parentElement &&
          e.parentElement.getBoundingClientRect().right > width + 2
        );
      });
      const small = [
        ...document.querySelectorAll(
          'a[href], button, [role="button"], select, summary',
        ),
      ]
        .filter(visible)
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
      const tinyText = [
        ...document.querySelectorAll('p, li, span, a, small, label'),
      ]
        .filter(visible)
        .filter(
          (e) =>
            e.childNodes.length &&
            [...e.childNodes].some(
              (n) => n.nodeType === 3 && n.textContent.trim().length > 3,
            ),
        )
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 12);
      return {
        title: document.title,
        scroll: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
        wide: wide
          .slice(0, 6)
          .map(
            (e) =>
              `${label(e)} → ${Math.round(e.getBoundingClientRect().right)}px`,
          ),
        smallTargets: small.length,
        smallSamples: [...new Set(small.map(label))].slice(0, 6),
        zoomingInputs: zoomy.length,
        tinyText: tinyText.length,
        tinySamples: [
          ...new Set(
            tinyText.map((e) => `${label(e)} ${getComputedStyle(e).fontSize}`),
          ),
        ].slice(0, 5),
        text: document.body.innerText,
      };
    });
    const name = route === '/' ? 'home' : route.slice(1).replaceAll('/', '-');
    await page.screenshot({ path: `${output}/${name}.png` });
    await page.screenshot({
      path: `${output}/${name}-full.png`,
      fullPage: true,
    });
    writeFileSync(`${output}/${name}.txt`, sample.text);
    delete sample.text;
    results.push({ route, status: response.status(), errors, ...sample });
    console.log(JSON.stringify(results.at(-1)));
    page.off('pageerror', onError);
  }
} finally {
  writeFileSync(`${output}/survey.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
if (results.some((r) => r.status !== 200 || r.errors.length || r.scroll > 391))
  process.exitCode = 1;
