// Chơi tự động bằng phím thật trên dist/index.html. node scripts/play.mjs win|lose|ui|phone <thư mục ảnh>
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium, devices } = createRequire('/')('playwright'); const mode = process.argv[2] || 'win', out = process.argv[3] || 'frames'; mkdirSync(out, { recursive: true });
const url = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html')).href;
const b = await chromium.launch(), ctx = await b.newContext(mode === 'phone' ? { ...devices['iPhone 13'] } : { viewport: { width: 1280, height: 720 } }); await ctx.setOffline(true);
const p = await ctx.newPage(), errs = []; p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.stack));
const ok = (c, m) => { console.log((c ? 'ĐẠT  ' : 'HỎNG ') + m); if (!c) process.exitCode = 1; }, shot = (n) => p.screenshot({ path: `${out}/${mode}-${n}.png` });
await p.goto(url); await p.waitForFunction(() => window.__game?.page, null, { timeout: 60000 });
const step = (s) => p.evaluate((x) => __game.step(x), s), sheet = () => p.evaluate(() => (document.querySelector('#sheet.on h1') || {}).textContent || '');
const st = () => p.evaluate(() => { const q = __game.page, G = q.G, P = q.player; return { x: P.x, z: P.z, hp: P.hp, carry: P.carry, ph: G.phase, hits: G.hits, cuts: G.cuts, iron: G.ironReady, open: q.fish.openTo, fx: q.fish.x, tail: G.tailLive?.x ?? null, t: q.stage.t, m: q.fx.marks.filter((m) => !m.done).map(({ x, z, w, d, r }) => ({ x, z, w: w || r * 2, d: d || r * 2 })) }; });
const held = new Set(); const hold = async (want) => { for (const k of held) if (!want.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of want) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } };
const toward = (s, x, z, e = 0.4) => { const w = new Set(); if (x - s.x > e) w.add('KeyD'); if (s.x - x > e) w.add('KeyA'); if (z - s.z > e) w.add('KeyS'); if (s.z - z > e) w.add('KeyW'); return w; };
async function skipStory() { for (let i = 0; i < 80 && (await st()).ph === 'intro'; i++) { await step(0.25); if (await p.locator('#story.on').count()) { if (i % 2 === 0 && i < 20) await shot('truyen'); await p.keyboard.press('Enter'); } } }
if (mode === 'win') {
  await p.evaluate(() => __game.begin('ch1c')); await skipStory(); ok((await st()).ph === 'fight', 'qua lời kể, vào trận');
  let last = -1, minHp = 5, cuts = 0, seen = {};
  for (let i = 0; i < 2600; i++) {
    const s = await st(); minHp = Math.min(minHp, s.hp); if (['done', 'lost'].includes(s.ph)) break;
    if (s.hits !== last) { last = s.hits; await step(0.15); await shot('sat' + last); console.log(`  sắt ${last} lúc ${s.t.toFixed(0)}s, sức ${s.hp}`); } if (s.cuts !== cuts) { cuts = s.cuts; await step(0.9); await shot('chem' + cuts); }
    let w = new Set(), act = false; const in_ = s.m.filter((m) => Math.abs(s.x - m.x) < m.w / 2 + 0.9 && Math.abs(s.z - m.z) < m.d / 2 + 0.8);
    if (in_.length) { const m = in_[0]; if (m.w > 12) w.add(m.z > 4 ? 'KeyW' : 'KeyS'); else w.add(s.x > 9 ? 'KeyA' : s.x < -9 ? 'KeyD' : s.x >= m.x ? 'KeyD' : 'KeyA'); }
    else if (s.ph === 'finale') { w = toward(s, s.fx, 2.4, 1); act = !w.size && i % 4 === 0; }
    else if (s.carry === 'hot') { if (s.open > 0.9) { if (!seen.hot) { seen.hot = 1; await shot('ha-mieng'); } act = true; } else w = toward(s, 0, 3.8, 1.5); }
    else if (s.carry === 'cold') act = true;
    else if (s.iron) { w = toward(s, 8.9, 3.2, 0.7); act = !w.size; } else if (s.tail !== null) { w = toward(s, s.tail + (s.x > s.tail ? 1.6 : -1.6), s.z, 0.5); act = i % 4 === 0; }
    await hold(w); if (act) { await p.keyboard.press('Space'); if (s.tail !== null && !seen.tail) { seen.tail = 1; await step(0.08); await shot('chem-duoi'); } } await step(0.1);
  }
  await hold(new Set()); const s = await st(); ok(s.hits === 3 && s.ph === 'done', `thắng sau ${s.t.toFixed(0)}s, sức thấp nhất ${minHp}`); await step(4.5); await p.waitForTimeout(900); await shot('ket'); ok((await sheet()) === 'Biển lặng', 'hiện tờ kết'); 
  await p.keyboard.press('Enter'); await step(3); ok(await p.evaluate(() => __game.cur) === 'ch2a', 'đọc tiếp sang chương hai'); await p.reload(); await p.waitForFunction(() => window.__game?.page, null, { timeout: 60000 }); const btn = await p.locator('#sheet button').allTextContents(); ok(btn[0] === 'Chơi tiếp' && btn.includes('Chọn chương'), 'tải lại vẫn nhớ chỗ: ' + btn.join(', ')); await p.getByText('Chọn chương').click(); await p.waitForTimeout(700); await shot('chon-chuong'); await p.getByText('Chương một').click(); await step(1); ok(await p.evaluate(() => __game.cur) === 'ch1a', 'chọn lại chương một');
} else if (mode === 'lose') {
  await p.evaluate(() => __game.begin('ch1c')); await skipStory(); for (let i = 0; i < 120 && (await st()).ph !== 'lost'; i++) await step(1); const s = await st(); ok(s.ph === 'lost' && s.hp === 0, `đứng yên thì thua sau ${s.t.toFixed(0)}s`);
  await step(3.2); await p.waitForTimeout(800); await shot('thua'); ok((await sheet()).startsWith('Sóng'), 'hiện tờ thua'); const t = Date.now(); await p.keyboard.press('Enter'); await step(0.1); console.log('  dựng lại trang', Date.now() - t, 'ms'); await step(6); const n = await st(); ok(n.ph === 'fight' && n.hits === 0, 'đánh lại, không phải xem lại lời kể');
} else if (mode === 'ui') {
  await p.keyboard.press('Enter'); await step(1); ok(await p.evaluate(() => __game.cur) === 'mo', 'Enter ở bìa mở trang đầu'); await p.evaluate(() => __game.begin('ch1c')); await skipStory(); const x0 = (await st()).x; await p.keyboard.down('ArrowRight'); await step(0.5); await p.keyboard.up('ArrowRight'); ok((await st()).x > x0 + 2, 'phím mũi tên đi được'); const x1 = (await st()).x; await p.keyboard.press('KeyK'); await step(0.3); ok((await st()).x - x1 > 3, 'lướt né');
  await p.keyboard.press('Escape'); await p.waitForTimeout(800); const t = (await st()).t; await step(1); ok((await sheet()) === 'Tạm dừng' && (await st()).t === t, 'Esc dừng đồng hồ'); await shot('dung'); await p.keyboard.press('Escape'); await step(0.5); ok((await st()).t > t, 'Esc chơi tiếp');
  await p.keyboard.down('KeyD'); await p.evaluate(() => dispatchEvent(new Event('blur'))); const a = (await st()).x; await step(0.4); ok(Math.abs((await st()).x - a) < 0.5, 'mất focus thì nhả phím'); await p.keyboard.up('KeyD');
  await p.setViewportSize({ width: 900, height: 700 }); await p.waitForTimeout(400); await step(0.1); await shot('doi-co'); await p.reload(); await p.waitForFunction(() => window.__game?.page, null, { timeout: 60000 }); ok((await sheet()) === 'Lạc Long Quân', 'tải lại trang');
  await p.waitForTimeout(4000); const f = await p.evaluate(async () => { const g = __game.page; const t0 = performance.now(); for (let i = 0; i < 40; i++) { g.update(1 / 60); g.render(); } g.stage.g.getImageData(0, 0, 1, 1); return (performance.now() - t0) / 40; }); console.log(`  mỗi khung ${f.toFixed(1)} ms (CPU, không GPU)`);
} else {
  await p.waitForTimeout(3500); await shot('bia-doc'); await p.locator('#sheet button').first().tap(); await step(1); ok(await p.evaluate(() => __game.cur) === 'mo', 'chạm vào bìa để mở truyện'); await p.evaluate(() => __game.begin('ch1c')); await step(3); await p.waitForTimeout(500); await shot('truyen-doc'); for (let i = 0; i < 60 && (await st()).ph === 'intro'; i++) { await step(0.25); if (await p.locator('#story.on').count()) await p.locator('#story button').tap(); } await step(1); await p.waitForTimeout(400); await shot('tran-doc');
  const x0 = (await st()).x, r = await p.locator('.stick').boundingBox(); await p.evaluate(([x, y]) => { const s = document.querySelector('.stick'); s.setPointerCapture = () => {}; s.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 5, clientX: x, clientY: y, bubbles: true })); }, [r.x + r.width * 0.95, r.y + r.height / 2]); await step(0.5); ok((await st()).x > x0 + 2, 'cần ảo đi được');
  await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(500); await step(0.1); await shot('tran-ngang'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'không tràn ngang');
}
ok(errs.length === 0, `không có lỗi console${errs.length ? ': ' + [...new Set(errs)].slice(0, 5).join(' | ') : ''}`); await b.close();
