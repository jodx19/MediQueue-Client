import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = path.resolve('dist/mediqueue-client/browser');
const PORT = 4311;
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
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'domcontentloaded' });
await page.waitForTimeout(2500);

const audit = await page.evaluate(() => {
  const scope = document.querySelector('app-landing');
  const norm = (v) => {
    const m = v.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map(x => parseFloat(x.trim()));
    if (p.length === 4 && p[3] === 0) return null;
    const [r, g, b] = p;
    return { rgb: `${r},${g},${b}`, alpha: p.length === 4 ? p[3] : 1 };
  };
  const hex = (rgb) => '#' + rgb.split(',').map(n => (+n).toString(16).padStart(2, '0')).join('').toUpperCase();
  const paintedOn = (el) => {
    const s = getComputedStyle(el);
    return ['Top', 'Right', 'Bottom', 'Left'].some(side => parseFloat(s[`border${side}Width`]) > 0);
  };
  const directText = (el) => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 0);

  const map = new Map();
  const add = (value, el, visible, kind) => {
    const n = norm(value);
    if (!n) return;
    let e = map.get(n.rgb);
    if (!e) { e = { rgb: n.rgb, hex: hex(n.rgb), alph: new Set(), count: 0, visibleCount: 0, kinds: new Set(), examples: [] }; map.set(n.rgb, e); }
    e.alph.add(n.alpha);
    e.count++;
    if (visible) e.visibleCount++;
    e.kinds.add(kind);
    if (e.examples.length < 3) {
      const cls = (el.getAttribute('class') || '').replace(/\s+/g, ' ').slice(0, 100);
      e.examples.push({ tag: el.tagName.toLowerCase(), cls, visible, kind, text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40) });
    }
  };

  for (const el of scope.querySelectorAll('*')) {
    const s = getComputedStyle(el);
    const visible = el.getClientRects().length > 0;
    if (directText(el)) add(s.color, el, visible, 'text');
    if (s.backgroundColor && norm(s.backgroundColor)) add(s.backgroundColor, el, visible, 'bg');
    if (paintedOn(el)) add(s.borderTopColor, el, visible, 'border');
  }

  const list = [...map.values()].map(e => ({ ...e, alph: [...e.alph].sort((a, b) => a - b), kinds: [...e.kinds] }));
  return {
    definition: 'Unique RGB bases painted inside <app-landing> only: text color of elements with direct text, background-color, and border color where border-width > 0. Alpha ignored, transparent excluded. Includes hidden tab panels in the DOM; visibleOnly restricts to elements with client rects.',
    totalUniqueBaseColorsAllDom: list.length,
    totalUniqueBaseColorsVisible: list.filter(e => e.visibleCount > 0).length,
    colors: list.sort((a, b) => b.count - a.count).map(e => ({
      hex: e.hex, rgb: e.rgb, kinds: e.kinds, alph: e.alph, count: e.count, visibleCount: e.visibleCount, examples: e.examples,
    })),
  };
});

const out = path.resolve('docs/landing-stage2-colors.json');
fs.writeFileSync(out, JSON.stringify(audit, null, 2));
console.log(JSON.stringify({
  definition: audit.definition,
  allDom: audit.totalUniqueBaseColorsAllDom,
  visible: audit.totalUniqueBaseColorsVisible,
  colors: audit.colors.map(c => ({ hex: c.hex, kinds: c.kinds, count: c.count, visibleCount: c.visibleCount })),
}, null, 2));
await browser.close();
server.close();
