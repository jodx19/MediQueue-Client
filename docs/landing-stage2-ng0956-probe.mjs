import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const msgs = [];
page.on('console', m => { if (m.type() === 'warning' || m.type() === 'error') msgs.push(`${m.type()}: ${m.text()}`); });
page.on('pageerror', e => msgs.push(`pageerror: ${e.message}`));

await page.goto('http://localhost:4200/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(4000);

const state = () => page.evaluate(() => { const el = document.querySelector('app-landing [dir]'); return { lang: el?.getAttribute('lang'), dir: el?.getAttribute('dir'), htmlLang: document.documentElement.lang }; });
const toggles = [];
for (let i = 0; i < 3; i++) {
  const btn = page.getByRole('button', { name: /English|العربية/ }).first();
  const before = await state();
  await btn.click();
  await page.waitForTimeout(1200);
  const after = await state();
  toggles.push({ before, after, ng0956: msgs.filter(m => m.includes('NG0956')).length });
}

const height = await page.evaluate(() => document.documentElement.scrollHeight);
const ng0956 = msgs.filter(m => m.includes('NG0956'));
console.log(JSON.stringify({ toggles, height, ng0956Count: ng0956.length, ng0956, other: msgs.filter(m => !m.includes('NG0956')).slice(0, 10) }, null, 2));
await browser.close();
