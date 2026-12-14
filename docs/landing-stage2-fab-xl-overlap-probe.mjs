// Measurement probe for the promo FAB breakpoint change (pill moves lg -> xl).
// Deferred (B7): the window scroll listener intentionally remains non-passive;
// this is logged as a follow-up, not changed here. Physical left-3/sm:left-6
// positioning (B9) is a deliberate design decision documented in the component.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('E:/ITI/MY-Projects/MediQueue EMR Clinic System/MediQueue-Client/package.json');
const { chromium } = require('playwright');

const BASE = process.env.PROBE_BASE || 'http://127.0.0.1:4401/';
const OUT = 'docs/landing-stage2-fab-xl-overlaps.json';

// 4 breakpoint-boundary widths x 2 languages x 4 scroll stops (down +400, then up to stop => FAB visible)
const widths = [
  { w: 1024, h: 768 },
  { w: 1180, h: 820 },
  { w: 1279, h: 900 },
  { w: 1280, h: 900 },
];
const stops = [824, 1600, 2600, 3600];

const inPage = () => {
  const banner = document.querySelector('[data-promo-banner]');
  const cs = banner ? getComputedStyle(banner) : null;
  const visible = !!banner && !!cs && cs.visibility !== 'hidden' && cs.display !== 'none' &&
    parseFloat(cs.opacity) > 0 && !banner.hasAttribute('inert');
  const br = banner ? banner.getBoundingClientRect() : null;
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height };
  };
  const inter = (a, b) => {
    const x = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    const y = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    return Math.round(x * y);
  };
  const hits = [];
  if (visible) {
    for (const el of document.querySelectorAll('a,button,input,select,textarea,[role="tab"],input[type="submit"]')) {
      if (el.closest('[data-promo-banner]')) continue;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= window.innerHeight) continue;
      const o = inter(br, rect(el));
      if (o <= 0) continue;
      const href = el.getAttribute('href') || '';
      const tag = el.tagName.toLowerCase();
      const type = (el.getAttribute('type') || '').toLowerCase();
      let cat;
      if (tag === 'input' || tag === 'select' || tag === 'textarea' || (tag === 'button' && type === 'submit') || (tag === 'a' && /register-clinic/.test(href))) {
        cat = 'a';
      } else if (tag === 'a' && href.startsWith('/book')) {
        cat = 'b';
      } else {
        cat = 'c';
      }
      hits.push({
        cat, tag, type, href,
        role: el.getAttribute('role') || null,
        id: el.id || null,
        text: (el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70),
        overlap: o,
      });
    }
  }
  return { visible, scrollY: Math.round(window.scrollY), banner: br ? { left: br.left, top: br.top, right: br.right, bottom: br.bottom, w: br.width, h: br.height } : null, hits };
};

const run = async () => {
  const browser = await chromium.launch({ headless: true });
  const results = { base: BASE, generatedAt: new Date().toISOString(), heights: [], overlaps: [] };

  // --- page heights at top (AR) for 375/390/414/768/1280 ---
  for (const [w, h] of [[375, 812], [390, 844], [414, 896], [768, 1024], [1280, 900]]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h } });
    await ctx.addInitScript(() => { try { localStorage.setItem('mediqueue_lang', 'ar'); } catch {} });
    const p = await ctx.newPage();
    await p.goto(BASE, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector('#hero-title');
    await p.waitForTimeout(2500);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(300);
    const height = await p.evaluate(() => document.documentElement.scrollHeight);
    results.heights.push({ vp: `${w}x${h}`, lang: 'ar', pageHeight: height });
    console.log(`HEIGHT ar ${w}x${h} = ${height}`);
    await ctx.close();
  }

  // --- overlap classification around the xl boundary ---
  for (const lang of ['ar', 'en']) {
    for (const vp of widths) {
      const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h } });
      await ctx.addInitScript((l) => { try { localStorage.setItem('mediqueue_lang', l); } catch {} }, lang);
      const p = await ctx.newPage();
      await p.goto(BASE, { waitUntil: 'domcontentloaded' });
      await p.waitForSelector('#hero-title');
      await p.waitForTimeout(2500);
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(300);

      for (const stop of stops) {
        await p.evaluate((y) => window.scrollTo(0, y + 400), stop);
        await p.waitForTimeout(500);
        await p.evaluate((y) => window.scrollTo(0, y), stop);
        await p.waitForTimeout(600);
        const s = await p.evaluate(inPage);
        const byCat = { a: [], b: [], c: [] };
        for (const hit of s.hits) byCat[hit.cat].push(hit);
        const row = {
          lang, vp: `${vp.w}x${vp.h}`, stop,
          promoVisible: s.visible,
          fab: s.banner ? { w: Math.round(s.banner.w), h: Math.round(s.banner.h) } : null,
          a: byCat.a, b: byCat.b, c: byCat.c,
        };
        results.overlaps.push(row);
        console.log(`OVERLAP ${lang} ${vp.w}x${vp.h} y=${stop} visible=${s.visible} FAB=${row.fab ? row.fab.w + 'x' + row.fab.h : 'null'} | a=${byCat.a.length} b=${byCat.b.length} c=${byCat.c.length}`);
        for (const h of byCat.a) console.log(`   [A-HARD] ${h.tag}${h.type ? '[' + h.type + ']' : ''} "${h.text}" href=${h.href} overlap=${h.overlap}`);
        for (const h of byCat.b) console.log(`   [B-BOOK] ${h.tag} "${h.text}" href=${h.href} overlap=${h.overlap}`);
        for (const h of byCat.c) console.log(`   [C-OTHER] ${h.tag} role=${h.role} "${h.text}" href=${h.href} overlap=${h.overlap}`);
      }
      await ctx.close();
    }
  }

  await browser.close();
  fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
  console.log('WROTE ' + OUT + ' heights=' + results.heights.length + ' rows=' + results.overlaps.length);
};

run().catch((e) => { console.error(e); process.exit(1); });
