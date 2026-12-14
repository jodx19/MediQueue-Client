import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('dist/mediqueue-client/browser');
const PORT = 4310;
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
const results = {};

for (const [label, w, h] of [['375', 375, 812], ['390', 390, 844], ['414', 414, 896], ['768', 768, 1024], ['1280', 1280, 900]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  const consoleMsgs = [];
  page.on('console', m => { if (['warning', 'error'].includes(m.type())) consoleMsgs.push(`${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => consoleMsgs.push(`pageerror: ${e.message}`));
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'networkidle' });
  // Guard: never measure before the global stylesheet is applied.
  await page.waitForFunction(() => {
    const f = document.querySelector('[data-promo-fab]');
    return !!f && getComputedStyle(f).minHeight === '44px';
  }, null, { timeout: 15000 });
  await page.waitForTimeout(400);

  const base = await page.evaluate(() => {
    const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, top: r.top, left: r.left, right: r.right, bottom: r.bottom, absTop: r.top + window.scrollY, absBottom: r.bottom + window.scrollY }; };
    const trial = document.querySelector('a[href="/register-clinic"]');
    const promo = document.querySelector('[data-promo-banner]');
    const inter = (a, b) => {
      if (!a || !b) return 0;
      const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
      const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      return Math.round(x * y);
    };
    const all = [...document.querySelectorAll('*')];
    const textColors = new Set(), bgColors = new Set();
    for (const el of all) {
      const s = getComputedStyle(el);
      if (el.children.length === 0 && el.textContent.trim()) textColors.add(s.color);
      if (s.backgroundColor !== 'rgba(0, 0, 0, 0)') bgColors.add(s.backgroundColor);
    }
    const promoEl = promo;
    const promoVisible = !!(promo
      && getComputedStyle(promo).visibility !== 'hidden'
      && !promo.hasAttribute('inert')
      && promo.getClientRects().length > 0);
    const promoRect = promoVisible ? rect(promo) : null;
    const searchForm = document.querySelector('app-search-panel form');
    const searchSubmit = document.querySelector('app-search-panel button[type="submit"]');
    const emrTab = document.querySelector('#demo-tab-emr');
    const interactive = [...document.querySelectorAll('a, button, input, select, form, app-trust-badges, [role="tab"]')]
      .filter(el => !promoEl || !promoEl.contains(el))
      .filter(el => el.getClientRects().length > 0);
    const promoOverlaps = interactive.map(el => ({
      tag: el.tagName.toLowerCase(),
      cls: (el.getAttribute('class') || '').replace(/\s+/g, ' ').slice(0, 70),
      text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
      href: el.getAttribute('href') || undefined,
      area: inter(promoRect, rect(el)),
    })).filter(x => x.area > 0).sort((a, b) => b.area - a.area).slice(0, 8);
    return {
      lang: document.documentElement.lang || document.body.lang || document.querySelector('[lang]')?.getAttribute('lang'),
      dir: document.querySelector('[dir]')?.getAttribute('dir'),
      hasMain: !!document.querySelector('main'),
      tabCount: document.querySelectorAll('[role="tab"]').length,
      tabpanelCount: document.querySelectorAll('[role="tabpanel"]').length,
      pageHeight: document.documentElement.scrollHeight,
      scrollY: window.scrollY,
      promoInDom: !!promo,
      promoVisible,
      promoInert: promo ? promo.hasAttribute('inert') : null,
      promoAriaHidden: promo ? promo.getAttribute('aria-hidden') : null,
      promoVisibility: promo ? getComputedStyle(promo).visibility : null,
      trial: rect(trial),
      promo: promoRect,
      searchForm: rect(searchForm),
      searchSubmit: rect(searchSubmit),
      emrTab: rect(emrTab),
      overlapArea: inter(promoRect, rect(trial)),
      overlapForm: inter(promoRect, rect(searchForm)),
      overlapSubmit: inter(promoRect, rect(searchSubmit)),
      overlapEmrTab: inter(promoRect, rect(emrTab)),
      promoOverlaps,
      textColors: [...textColors].sort(),
      bgColors: [...bgColors].sort(),
    };
  });

  const tabs = await page.evaluate(() => {
    const first = document.querySelector('[role="tab"]');
    const list = document.querySelector('[role="tablist"]');
    return { firstId: first?.id, listTag: list?.tagName, listRole: list?.getAttribute('role') };
  });
  await page.locator('[role="tab"]').first().focus();
  await page.waitForTimeout(150);
  const focusBefore = await page.evaluate(() => ({ id: document.activeElement?.id, role: document.activeElement?.getAttribute('role') }));
  await page.keyboard.press('End');
  await page.waitForTimeout(200);
  const endFocus = await page.evaluate(() => ({ id: document.activeElement?.id, role: document.activeElement?.getAttribute('role') }));
  await page.keyboard.press('Tab');
  await page.waitForTimeout(150);
  const afterTab = await page.evaluate(() => ({ id: document.activeElement?.id, role: document.activeElement?.getAttribute('role'), tag: document.activeElement?.tagName }));
  await page.keyboard.press('Shift+Tab');

  results[label] = { viewport: `${w}x${h}`, ...base, tabs, endFocus, afterTab, consoleMsgs };
  await page.close();
}

const out = path.resolve('docs/landing-stage2-measurements.json');
fs.writeFileSync(out, JSON.stringify(results, null, 2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(results).map(([k, v]) => [k, {
  viewport: v.viewport,
  pageHeight: v.pageHeight,
  promoInDom: v.promoInDom,
  promoVisible: v.promoVisible,
  promoInert: v.promoInert,
  overlapArea: v.overlapArea,
  overlapForm: v.overlapForm,
  overlapSubmit: v.overlapSubmit,
  overlapEmrTab: v.overlapEmrTab,
  trial: v.trial,
  promo: v.promo,
  promoOverlaps: v.promoOverlaps,
  endFocus: v.endFocus,
  afterTab: v.afterTab,
  consoleMsgs: v.consoleMsgs,
}])), null, 2));
await browser.close();
server.close();
