import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('dist/mediqueue-client/browser');
const PORT = 4314;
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
const results = {};

for (const [label, w, h] of [['375', 375, 812], ['390', 390, 844], ['414', 414, 896], ['768', 768, 1024]]) {
  for (const lang of ['ar', 'en']) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const consoleMsgs = [];
    page.on('console', m => { if (['warning', 'error'].includes(m.type())) consoleMsgs.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => consoleMsgs.push(`pageerror: ${e.message}`));
    await page.goto(URL, { waitUntil: 'networkidle' });
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        await page.waitForFunction(() => {
          const f = document.querySelector('[data-promo-fab]');
          const span = f && f.querySelector('span');
          return !!f && getComputedStyle(f).minHeight === '44px'
            && (window.innerWidth >= 640 || (span && getComputedStyle(span).display === 'none'));
        }, null, { timeout: 8000 });
        break;
      } catch {
        await page.reload({ waitUntil: 'networkidle' });
      }
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);

    if (lang === 'en') {
      await page.locator('button:visible').filter({ hasText: /English|العربية/ }).first().click();
      await page.waitForTimeout(600);
    }

    // Requested state: scroll down then up 400, so the FAB is visible.
    // At 768 the viewport (1024) is taller than 1400-400, so 1400/-400 would land
    // inside the first viewport where the FAB is hidden by design; scroll deeper
    // there so the FAB is genuinely on screen, and record the exact amounts.
    const downAmount = w >= 768 ? h + 600 : 1400;
    await page.mouse.wheel(0, downAmount);
    await page.waitForTimeout(600);
    await page.mouse.wheel(0, -400);
    await page.waitForTimeout(600);

    const isVisible = () => page.evaluate(() => {
      const banner = document.querySelector('[data-promo-banner]');
      const fab = document.querySelector('[data-promo-fab]');
      return !!(banner && fab
        && getComputedStyle(banner).visibility !== 'hidden'
        && !banner.hasAttribute('inert')
        && fab.getClientRects().length > 0);
    });
    let visible = await isVisible();
    let nudges = 0;
    while (!visible && nudges < 10) {
      await page.mouse.wheel(0, -150);
      await page.waitForTimeout(300);
      nudges++;
      visible = await isVisible();
    }

    const data = await page.evaluate((visible) => {
      const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, top: r.top, left: r.left, right: r.right, bottom: r.bottom, absTop: r.top + window.scrollY, absBottom: r.bottom + window.scrollY }; };
      const inter = (a, b) => {
        if (!a || !b) return 0;
        const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
        const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
        return Math.round(x * y);
      };
      const inViewport = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
      const describe = (el, fr) => el ? ({
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute('type') || undefined,
        text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60),
        ariaLabel: el.getAttribute('aria-label') || undefined,
        placeholder: el.getAttribute('placeholder') || undefined,
        href: el.getAttribute('href') || undefined,
        id: el.id || undefined,
        rect: rect(el),
        area: inter(fr, rect(el)),
      }) : null;

      const fab = document.querySelector('[data-promo-fab]');
      const fr = visible && fab ? fab.getBoundingClientRect() : null;
      const trial = document.querySelector('a[href="/register-clinic"]');
      const form = document.querySelector('app-search-panel form');
      const submit = document.querySelector('app-search-panel button[type="submit"]');

      const all = [...document.querySelectorAll('a, button, input, select, textarea, [role="tab"]')]
        .filter(el => !el.closest('[data-promo-banner]'))
        .filter(el => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return s.visibility !== 'hidden' && s.display !== 'none' && inViewport(r);
        })
        .map(el => describe(el, fr))
        .filter(x => x.area > 0)
        .sort((a, b) => b.area - a.area);

      const visibleInteractive = [...document.querySelectorAll('a, button, input, select, textarea, [role="tab"]')]
        .filter(el => !el.closest('[data-promo-banner]'))
        .filter(el => {
          const s = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return s.visibility !== 'hidden' && s.display !== 'none' && inViewport(r);
        }).length;

      return {
        lang: document.querySelector('app-landing [lang]')?.getAttribute('lang'),
        dir: document.querySelector('app-landing [dir]')?.getAttribute('dir'),
        scrollY: Math.round(window.scrollY),
        fabVisible: !!visible,
        visibleInteractive,
        fab: fab ? { ...rect(fab), text: (fab.textContent || '').trim().replace(/\s+/g, ' ') } : null,
        trial: describe(trial, fr),
        form: describe(form, fr),
        submit: describe(submit, fr),
        overlapCount: all.length,
        overlaps: all.slice(0, 12),
      };
    }, visible);

    results[`${label}-${lang}`] = { viewport: `${w}x${h}`, langRequested: lang, visible, nudges, downAmount, ...data, consoleMsgs };
    await page.close();
  }
}

const out = path.resolve('docs/landing-stage2-fab-visible-overlaps.json');
fs.writeFileSync(out, JSON.stringify(results, null, 2));
for (const [k, v] of Object.entries(results)) {
  console.log(`${k} | ${v.viewport} | lang=${v.lang} dir=${v.dir} | visible=${v.fabVisible} down=${v.downAmount} scrollY=${v.scrollY} | fab=${v.fab ? `${v.fab.w}x${v.fab.h}` : 'n/a'} | checked=${v.visibleInteractive} | trial=${v.trial?.area} form=${v.form?.area} submit=${v.submit?.area} | overlaps=${v.overlapCount}`);
}
await browser.close();
server.close();
