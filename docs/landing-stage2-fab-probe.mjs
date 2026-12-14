import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('dist/mediqueue-client/browser');
const PORT = 4313;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let file = path.join(ROOT, urlPath);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(ROOT, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(PORT, '127.0.0.1', r));

const browser = await chromium.launch();
const URL = `http://127.0.0.1:${PORT}/`;

// Never measure before the global stylesheet is applied: min-h-[44px] is a
// Tailwind utility on the FAB, so it only computes to 44px once CSS is live.
const ready = async (page) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.waitForFunction(() => {
        const f = document.querySelector('[data-promo-fab]');
        const span = f && f.querySelector('span');
        return !!f && getComputedStyle(f).minHeight === '44px'
          && (window.innerWidth >= 640 || (span && getComputedStyle(span).display === 'none'));
      }, null, { timeout: 8000 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);
      return;
    } catch {
      await page.reload({ waitUntil: 'networkidle' });
    }
  }
  throw new Error('global stylesheet never applied');
};

const snapshot = (page) => page.evaluate(() => {
  const banner = document.querySelector('[data-promo-banner]');
  const fab = document.querySelector('[data-promo-fab]');
  const cs = banner ? getComputedStyle(banner) : null;
  const fs = fab ? getComputedStyle(fab) : null;
  const r = fab ? fab.getBoundingClientRect() : null;
  const text = fab ? fab.querySelector('span') : null;
  return {
    scrollY: Math.round(window.scrollY),
    vw: window.innerWidth,
    vh: window.innerHeight,
    sheets: document.styleSheets.length,
    mqSm: matchMedia('(min-width: 640px)').matches,
    bannerCls: banner ? banner.className : null,
    fabCls: fab ? fab.className : null,
    fabCount: document.querySelectorAll('[data-promo-fab]').length,
    bannerCount: document.querySelectorAll('[data-promo-banner]').length,
    promoInDom: !!banner,
    promoVisible: !!(banner && cs.visibility !== 'hidden' && !banner.hasAttribute('inert')),
    promoInert: banner ? banner.hasAttribute('inert') : null,
    promoAriaHidden: banner ? banner.getAttribute('aria-hidden') : null,
    promoVisibility: cs ? cs.visibility : null,
    fab: fab ? {
      tag: fab.tagName,
      ariaLabel: fab.getAttribute('aria-label'),
      ariaHaspopup: fab.getAttribute('aria-haspopup'),
      width: Math.round(r.width),
      height: Math.round(r.height),
      textDisplay: text ? getComputedStyle(text).display : null,
      animationName: cs.animationName,
      animationDuration: cs.animationDuration,
      outline: fs.outlineStyle,
      boxShadow: fs.boxShadow,
    } : null,
  };
});

const results = {};

// ── 1. Mobile 375: hidden at top, scroll-away, focus, modal, dismissal ──
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'no-preference' });
  const consoleMsgs = [];
  page.on('console', m => { if (['warning', 'error'].includes(m.type())) consoleMsgs.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => consoleMsgs.push(`pageerror: ${e.message}`));
  await page.goto(URL, { waitUntil: 'networkidle' });
  await ready(page);

  const atTop = await snapshot(page);

  // Keyboard must not reach a promo that is not shown.
  let focusableAtTop = false;
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(() => !!document.activeElement?.closest?.('[data-promo-banner]'))) { focusableAtTop = true; break; }
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(350);

  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(450);
  const afterScrollDown = await snapshot(page);

  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(450);
  const afterScrollUp = await snapshot(page);

  // Focus the element right before the promo, without scrolling the page
  // (a programmatic scroll would flip the scroll-away state), then Tab onto it.
  await page.evaluate(() => {
    const els = [...document.querySelectorAll('main a, main button, main input, main select')].filter(e => e.getClientRects().length > 0);
    els[els.length - 1]?.focus({ preventScroll: true });
  });
  await page.mouse.wheel(0, -60);
  await page.waitForTimeout(350);
  const beforeTab = await snapshot(page);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  const focused = await page.evaluate(() => {
    const el = document.activeElement;
    const s = el ? getComputedStyle(el) : null;
    return {
      isFab: !!el?.matches?.('[data-promo-fab]'),
      focusVisible: !!el?.matches?.(':focus-visible'),
      boxShadow: s?.boxShadow,
      outline: s?.outlineStyle,
    };
  });

  let modalViaKeyboard = { skipped: 'promo not focused' };
  let modalClosedByEscape = null;
  if (focused.isFab) {
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    modalViaKeyboard = await page.evaluate(() => ({
      open: !!document.querySelector('[role="dialog"]'),
      title: document.querySelector('#promo-modal-title')?.textContent?.trim(),
      dismissLink: [...document.querySelectorAll('[role="dialog"] button')].map(b => b.textContent.trim()).filter(Boolean),
    }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    modalClosedByEscape = await page.evaluate(() => !document.querySelector('[role="dialog"]'));
  }

  let dismissVisible = false;
  let clickError = null;
  try {
    await page.click('[data-promo-fab]', { timeout: 5000 });
    await page.waitForTimeout(250);
    const dismiss = page.locator('[role="dialog"] button', { hasText: /مرة أخرى|again/i }).first();
    dismissVisible = await dismiss.isVisible().catch(() => false);
    if (dismissVisible) await dismiss.click();
    await page.waitForTimeout(300);
  } catch (err) {
    clickError = String(err).slice(0, 400);
  }
  const afterDismiss = await snapshot(page);

  results.mobile375 = { atTop, focusableAtTop, afterScrollDown, afterScrollUp, beforeTab, focused, modalViaKeyboard, modalClosedByEscape, dismissVisible, clickError, afterDismiss, consoleMsgs };
  await page.close();
}

// ── 2b. Focus retention: Tab to the FAB, then hide it by scrolling down ──
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await ready(page);
  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(400);
  await page.evaluate(() => {
    const els = [...document.querySelectorAll('main a, main button, main input, main select')].filter(e => e.getClientRects().length > 0);
    els[els.length - 1]?.focus({ preventScroll: true });
  });
  await page.mouse.wheel(0, -60);
  await page.waitForTimeout(300);
  await page.keyboard.press('Tab');
  await page.waitForTimeout(200);
  const beforeHide = await page.evaluate(() => ({
    isFab: !!document.activeElement?.matches?.('[data-promo-fab]'),
    activeTag: document.activeElement?.tagName,
    activeId: document.activeElement?.id,
    activeInsidePromo: !!document.activeElement?.closest?.('[data-promo-banner]'),
  }));

  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(600);
  const afterHide = await page.evaluate(() => {
    const banner = document.querySelector('[data-promo-banner]');
    return {
      promoInDom: !!banner,
      promoVisible: !!banner && getComputedStyle(banner).visibility !== 'hidden',
      promoInert: banner ? banner.hasAttribute('inert') : null,
      activeTag: document.activeElement?.tagName,
      activeId: document.activeElement?.id,
      activeIsBody: document.activeElement === document.body,
      activeInsidePromo: !!document.activeElement?.closest?.('[data-promo-banner]'),
    };
  });
  results.focusRetention = { beforeHide, afterHide };
  await page.close();
}

// ── 2c. prefers-reduced-motion: must still show, no entrance animation ──
{
  const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await ready(page);
  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(400);
  results.reducedMotion = await snapshot(page);
  await page.close();
}

// ── 3. 768: pill appears after the first viewport ──
{
  const page = await browser.newPage({ viewport: { width: 768, height: 1024 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await ready(page);
  const atTop = await snapshot(page);
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(400);
  const shown = await snapshot(page);
  results.tablet768 = { atTop, shown };
  await page.close();
}

// ── 4. 1280: pill appears after the first viewport ──
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(URL, { waitUntil: 'networkidle' });
  await ready(page);
  await page.mouse.wheel(0, 1400);
  await page.waitForTimeout(400);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(400);
  results.desktop1280 = await snapshot(page);
  await page.close();
}

const out = path.resolve('docs/landing-stage2-fab-a11y.json');
fs.writeFileSync(out, JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
await browser.close();
server.close();
