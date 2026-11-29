// Run: node tests/e2e/leak-finder-review.mjs   (dev server on BASE_URL)
//
// Walks the free assessment (/agent-mapper) end to end at five widths, from a
// small phone to a desktop: answers every step, waits for the starting point,
// opens the enquiry form, and stops there. It never sends the enquiry, and
// the recommendation request is answered from the rules (MAPPER_REVIEW_RULES)
// so a review run spends nothing on a model.
//
// For each width it records sideways overflow, tap targets under 44px, fields
// under 16px (which make a phone zoom), how far down the page the first
// question sits, how long the starting point took, and screenshots of each
// step in work/leak-finder-review/.
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.BASE_URL || 'http://localhost:3000';
const output = 'work/leak-finder-review';
mkdirSync(output, { recursive: true });

const sizes = [
  { name: 'phone-s', width: 320, height: 640, mobile: true },
  { name: 'phone', width: 390, height: 844, mobile: true },
  { name: 'tablet', width: 768, height: 1024, mobile: true },
  { name: 'laptop', width: 1280, height: 800, mobile: false },
  { name: 'desktop', width: 1440, height: 900, mobile: false },
];
const only = process.env.SIZES?.split(',');

const audit = () => {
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
    `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : ''} "${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}"`;
  const scope = document.querySelector('.lf') || document.body;
  const small = [
    ...scope.querySelectorAll(
      'a[href], button, label.lf-choice, select, summary',
    ),
  ]
    .filter(visible)
    .filter((e) => getComputedStyle(e).display !== 'inline')
    .filter((e) => e.getBoundingClientRect().height < 44)
    .map((e) => `${label(e)} h${Math.round(e.getBoundingClientRect().height)}`);
  const zoomy = [
    ...scope.querySelectorAll(
      'input:not([type=checkbox]):not([type=radio]), select, textarea',
    ),
  ]
    .filter(visible)
    .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16)
    .map((e) => `${label(e)} ${getComputedStyle(e).fontSize}`);
  const tiny = [
    ...scope.querySelectorAll(
      'p, span, small, strong, label, li, dt, dd, legend',
    ),
  ]
    .filter(visible)
    .filter((e) =>
      [...e.childNodes].some(
        (n) => n.nodeType === 3 && n.textContent.trim().length > 2,
      ),
    )
    .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 13)
    .map((e) => `${label(e)} ${getComputedStyle(e).fontSize}`);
  return {
    overflow: document.documentElement.scrollWidth > width + 1,
    small: [...new Set(small)].slice(0, 8),
    zoomy,
    tiny: [...new Set(tiny)].slice(0, 8),
  };
};

const browser = await chromium.launch();
const results = [];
try {
  for (const size of sizes.filter((s) => !only || only.includes(s.name))) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.mobile,
      hasTouch: size.mobile,
      deviceScaleFactor: size.mobile ? 2 : 1,
    });
    // Nothing leaves the page: the enquiry is never sent, and the starting
    // point is asked for with the review flag so the server skips the model.
    await context.route('**/api/opportunities', (route) => route.abort());
    await context.route('**/api/recommendation', async (route) => {
      const request = route.request();
      await route.continue({
        headers: { ...request.headers(), 'x-mapper-review': 'rules' },
      });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${base}/agent-mapper`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    const firstQuestion = await page.evaluate(() =>
      Math.round(
        document.querySelector('.lf-step h2')?.getBoundingClientRect().top +
          scrollY,
      ),
    );
    const steps = [];
    await page.screenshot({ path: `${output}/${size.name}-0-open.png` });
    for (let i = 1; i <= 12; i++) {
      if (await page.locator('.lf-result').count()) break;
      const panel = page.locator('.lf-step');
      await panel.scrollIntoViewIfNeeded();
      // First real option in each group; leave text fields and "Something else".
      const groups = panel.locator('fieldset.lf-group');
      for (let g = 0; g < (await groups.count()); g++) {
        const option = groups
          .nth(g)
          .locator('label.lf-choice', { hasNotText: 'Something else' })
          .first();
        if (await option.count()) await option.click();
      }
      steps.push({ step: i, ...(await page.evaluate(audit)) });
      await page.screenshot({ path: `${output}/${size.name}-${i}-step.png` });
      const next = panel.locator('.lf-next');
      if (await next.isDisabled())
        throw Error(`step ${i} would not continue at ${size.name}`);
      await next.click();
      // After the last step the starting point has to arrive first.
      await page.waitForSelector('.lf-step h2, .lf-result h2', {
        timeout: 95000,
      });
      await page.waitForTimeout(900);
      // The next question has to arrive where the reader is looking, with
      // focus on it, not somewhere among the last step's options.
      const landed = await page.evaluate(() => {
        const h = document.querySelector(
          '.lf-step h2, .lf-result h2, .lf-loading',
        );
        if (!h) return 'none';
        const r = h.getBoundingClientRect();
        return r.top >= 60 && r.bottom <= innerHeight
          ? 'in view'
          : `off screen (${Math.round(r.top)}px)`;
      });
      steps[steps.length - 1].nextLanded = landed;
    }
    const t0 = Date.now();
    await page.waitForSelector('.lf-result h2', { timeout: 95000 });
    const waitedMs = Date.now() - t0;
    await page.locator('.lf-result').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${size.name}-result.png` });
    await page.screenshot({
      path: `${output}/${size.name}-result-full.png`,
      fullPage: true,
    });
    const resultAudit = await page.evaluate(audit);
    const enquire = page.locator('.lf-send .lf-next');
    await enquire.click();
    await page.waitForTimeout(300);
    await page.locator('.lf-form').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${output}/${size.name}-form.png` });
    const formAudit = await page.evaluate(audit);
    const pageHeight = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    results.push({
      size: size.name,
      errors,
      firstQuestion,
      waitedMs,
      pageHeight,
      steps,
      result: resultAudit,
      form: formAudit,
    });
    console.log(JSON.stringify(results.at(-1)));
    await context.close();
  }
} finally {
  writeFileSync(`${output}/survey.json`, JSON.stringify(results, null, 2));
  await browser.close();
}
