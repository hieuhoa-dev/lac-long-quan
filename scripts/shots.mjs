// Chụp các mốc của trận trùm. node scripts/shots.mjs <thư mục ảnh>
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('/')('playwright'); const out = process.argv[2] || 'frames'; mkdirSync(out, { recursive: true });
const url = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html')).href;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('[console]', m.text())); p.on('pageerror', (e) => console.log('[pageerror]', e.stack));
await p.goto(url); await p.waitForTimeout(9000); await p.screenshot({ path: `${out}/00-bia.png` });
let t0 = Date.now(); await p.evaluate(() => { __game.begin(true); }); console.log('dựng trang ms', Date.now() - t0);
const step = (s) => p.evaluate((x) => __game.step(x), s), shot = async (n) => { await p.screenshot({ path: `${out}/${n}.png` }); };
await step(0.9); await shot('01-dang-dung'); await step(3.2); await shot('02-vao-tran');
await p.evaluate(() => { const G = __game.page.G; G.player.hurt = () => false; }); for (let i = 0; i < 12; i++) { await step(1.1); await shot('1' + String(i).padStart(2, '0')); }
await b.close();
