import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('dist/mediqueue-client/browser');
const PORT = 4319;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.ico': 'image/x-icon' };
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

const ready = async (page) => {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.waitForFunction(() => {
        const f = document.querySelector('[data-promo-fab]');
        const span = f && f.querySelector('span');
        return !!f && getComputedStyle(f).minHeight === '44px'
          && (window.innerWidth >= 1024 || (span && getComputedStyle(span).display === 'none'));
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

const isVisible = (page) => page.evaluate(() => {
  const banner = document.querySelector('[data-promo-banner]');
  const fab = document.querySelector('[data-promo-fab]');
  return !!(banner && fab
    && getComputedStyle(banner).visibility !== 'hidden'
    && !banner.hasAttribute('inert')
    && fab.getClientRects().length > 0);
});

const measure = (page) => page.evaluate(() => {
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, top: r.top, left: r.left, right: r.right, bottom: r.bottom, absTop: r.top + window.scrollY, absBottom: r.bottom + window.scrollY }; };
  const inter = (a, b) => {
    if (!a || !b) return 0;
    const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return Math.round(x * y);
  };
  const inViewport = (r) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  const describe = (el, fr) => {
    const r = el.getBoundingClientRect();
    return {
      tag: el.tagName.toLowerCase(),
      type: el.getAttribute('type') || undefined,
      role: el.getAttribute('role') || undefined,
      text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70),
      ariaLabel: el.getAttribute('aria-label') || undefined,
      placeholder: el.getAttribute('placeholder') || undefined,
      href: el.getAttribute('href') || undefined,
      id: el.id || undefined,
      rect: rect(el),
      area: inter(fr, rect(el)),
    };
  };

  const fab = document.querySelector('[data-promo-fab]');
  const fr = fab.getBoundingClientRect();
  const trial = document.querySelector('a[href="/register-clinic"]');
  const form = document.querySelector('app-search-panel form');
  const submit = document.querySelector('app-search-panel button[type="submit"]');

  const visibleAll = [...document.querySelectorAll('a, button, input, select, textarea, [role="tab"]')]
    .filter(el => !el.closest('[data-promo-banner]'))
    .filter(el => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.visibility !== 'hidden' && s.display !== 'none' && inViewport(r);
    });
  const overlaps = visibleAll.map(el => describe(el, fr)).filter(x => x.area > 0).sort((a, b) => b.area - a.area);

  // Anything under the FAB's own box at all (for context, not only interactive).
  const underFab = document.elementsFromPoint(fr.left + fr.width / 2, fr.top + fr.height / 2)
    .filter(el => el !== fab && !el.closest('[data-promo-banner]'))
    .slice(0, 3)
    .map(el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.getAttribute('class') ? '.' + String(el.getAttribute('class')).split(/\s+/).slice(0, 2).join('.') : ''));

  return {
    lang: document.querySelector('app-landing [lang]')?.getAttribute('lang'),
    dir: document.querySelector('app-landing [dir]')?.getAttribute('dir'),
    scrollY: Math.round(window.scrollY),
    vw: window.innerWidth,
    vh: window.innerHeight,
    sheets: document.styleSheets.length,
    fab: { ...rect(fab), text: (fab.textContent || '').trim().replace(/\s+/g, ' '), fontSize: getComputedStyle(fab).fontSize },
    trial: trial ? describe(trial, fr) : null,
    form: form ? describe(form, fr) : null,
    submit: submit ? describe(submit, fr) : null,
    visibleInteractive: visibleAll.length,
    underFab,
    overlaps,
  };
});

const results = {};
for (const [label, w, h] of [['640', 640, 768], ['768', 768, 768], ['1023', 1023, 768], ['1024', 1024, 768]]) {
  for (const lang of ['ar', 'en']) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const consoleMsgs = [];
    page.on('console', m => { if (['warning', 'error'].includes(m.type())) consoleMsgs.push(`${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => consoleMsgs.push(`pageerror: ${e.message}`));
    await page.goto(URL, { waitUntil: 'networkidle' });
    await ready(page);

    if (lang === 'en') {
      await page.locator('button:visible').filter({ hasText: /English|العربية/ }).first().click();
      await page.waitForTimeout(600);
    }

    const points = [];
    for (const target of [1224, 2000, 3000, 4000]) {
      // Deterministic scroll: CSS smooth-scrolling would otherwise swallow the
      // requested 400px, so both moves are instant and verified by scrollY.
      await page.evaluate(t => window.scrollTo({ top: t, behavior: 'instant' }), target);
      await page.waitForFunction(t => Math.abs(window.scrollY - t) < 2, target, { timeout: 5000 });
      await page.waitForTimeout(250);
      // The requested 400px upward scroll (this is what makes the FAB visible).
      await page.evaluate(t => window.scrollTo({ top: t, behavior: 'instant' }), target - 400);
      await page.waitForFunction(t => Math.abs(window.scrollY - t) < 2, target - 400, { timeout: 5000 });
      await page.waitForTimeout(500);

      let visible = await isVisible(page);
      let nudges = 0;
      while (!visible && nudges < 8) {
        await page.mouse.wheel(0, -40);
        await page.waitForTimeout(250);
        nudges++;
        visible = await isVisible(page);
      }

      const data = await measure(page);
      points.push({ target, visible, nudges, ...data });
    }

    results[`${label}-${lang}`] = { viewport: `${w}x${h}`, langRequested: lang, points, consoleMsgs };
    await page.close();
  }
}

const out = path.resolve('docs/landing-stage2-tablet-overlaps.json');
fs.writeFileSync(out, JSON.stringify(results, null, 2));
for (const [k, v] of Object.entries(results)) {
  for (const p of v.points) {
    const areas = p.overlaps.map(o => `${o.tag}${o.href ? `[${o.href}]` : ''}=${o.area}`).join(', ') || 'none';
    console.log(`${k} | target=${p.target} scrollY=${p.scrollY} | visible=${p.visible} nudges=${p.nudges} | fab=${Math.round(p.fab.w)}x${Math.round(p.fab.h)} | checked=${p.visibleInteractive} | trial=${p.trial?.area} form=${p.form?.area} submit=${p.submit?.area} | overlaps(${p.overlaps.length}): ${areas}`);
  }
}
await browser.close();
server.close();
