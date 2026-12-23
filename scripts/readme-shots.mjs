// Chụp ảnh cho README từ dist/index.html. node scripts/readme-shots.mjs [cảnh,cảnh] → docs/*.jpg
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('/')('playwright'), root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), only = process.argv[2]?.split(','); mkdirSync(path.join(root, 'docs'), { recursive: true });
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.25 }); p.on('pageerror', (e) => { console.log(e.stack); process.exitCode = 1; });
const url = pathToFileURL(path.join(root, 'dist/index.html')).href, step = (s) => p.evaluate((x) => __game.step(x), s), put = (x, z, face = 1) => p.evaluate(([x, z, f]) => { const A = __game.page.player.A; A.x = x; A.z = z; A.face = f; }, [x, z, face]);
const until = async (fn, dt = 0.2, n = 400) => { for (let i = 0; i < n; i++) { if (await p.evaluate(fn)) return; await step(dt); } throw new Error('không tới được cảnh'); };
const open = async (id, father) => { await p.goto('about:blank'); await p.goto(url + '#nocover'); await p.waitForFunction(() => window.__game?.ready); await p.evaluate((i) => { __game.step(0); __game.begin(i, true); }, id); if (father) await p.evaluate(() => { __game.page.K.mem.father = true; __game.begin('ch3c', true); }); await step(0.1); await p.evaluate(() => { __game.page.player.hurt = () => false; }); };
const scenes = {
  bia: async () => { await p.goto(url); await p.waitForFunction(() => window.__game?.page); await step(6); },
  'ngu-tinh': async () => { await open('ch1c'); await until(() => __game.page.fish.openTo === 1); await put(-3, 5); await step(0.7); },
  'ren-sat': async () => { await open('ch1b'); await step(4); for (let i = 0; i < 3; i++) { await p.evaluate(() => { __game.page.player.carry = 'log'; }); await put(3, 0.3); await p.evaluate(() => __game.page.player.onThrow()); await step(1.4); } await put(-0.4, 3.8, -1); await until(() => __game.page.K.rings.length > 0); await until(() => { const r = __game.page.K.rings[0]; return r && r.u > 0.55 && r.u < 0.8; }, 0.05); },
  'ho-tinh-gia-dang': async () => { await open('ch2a'); await step(5); await put(-7, 4.4); await step(0.3); },
  'ho-tinh': async () => { await open('ch2c'); await step(3); await put(0, 7); await until(() => /phân thân/.test(document.querySelector('#say').textContent) && document.querySelector('#say.on') && /chín đuôi/.test(document.querySelector('#say').textContent)); await step(1.3); },
  'giu-lua': async () => { await open('ch3b'); await step(3.2); await p.evaluate(() => { __game.page.player.carry = 'torch'; }); for (const [x, z] of [[-7.4, 5.6], [-3.4, -1.2], [4.4, 5.4]]) { await put(x - 1, z + 0.7); await step(0.6); } await step(1); },
  'moc-tinh': async () => { await open('ch3c', true); await until(() => /trống đồng/.test(document.querySelector('#say').textContent)); await put(7.2, 5.3); await until(() => __game.page.K.rings.length > 0); await until(() => { const r = __game.page.K.rings[0]; return r && r.u > 0.5 && r.u < 0.8; }, 0.05); },
  ket: async () => { await open('ket'); await step(4); for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await step(1); } },
};
for (const [n, f] of Object.entries(scenes)) if (!only || only.includes(n)) { await f(); await p.waitForTimeout(700); await p.screenshot({ path: path.join(root, 'docs', n + '.jpg'), type: 'jpeg', quality: 84 }); console.log(n); }
await b.close();
