// Xem nhanh một trang: node scripts/look.mjs <thư mục> <mã trang> <giây,giây,...> [mã JS chạy trước]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('/')('playwright'), [, , out, id, ts, js] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 900 } }); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log('[console]', m.text())); p.on('pageerror', (e) => console.log('[pageerror]', e.stack.slice(0, 600)));
await p.goto(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html')).href + '#nocover'); await p.waitForFunction(() => window.__game?.ready);
const t0 = Date.now(); await p.evaluate((i) => { __game.step(0); __game.begin(i, true); __game.input.enabled = true; }, id); console.log(id, 'dựng', Date.now() - t0, 'ms'); let t = 0;
for (const s of ts.split(',')) { const d = +s - t; t = +s; await p.evaluate((x) => __game.step(x), d); if (js && t >= 3) await p.evaluate(js); await p.evaluate(() => __game.step(0.05)); await p.waitForTimeout(350); await p.screenshot({ path: `${out}/${id}-${s}.jpg`, type: 'jpeg', quality: 80 }); }
await b.close();
