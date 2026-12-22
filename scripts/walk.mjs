// Chơi tự động một trang bằng phím thật, theo mục tiêu mà trang tự chỉ. node scripts/walk.mjs <mã trang> <thư mục ảnh> [lose]
import { createRequire } from 'node:module'; import { mkdirSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire('/')('playwright'), [, , id, out = 'frames', lose] = process.argv; mkdirSync(out, { recursive: true });
const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await ctx.setOffline(true); const p = await ctx.newPage(), errs = []; p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errs.push(m.text())); p.on('pageerror', (e) => errs.push(e.stack.slice(0, 500)));
const ok = (c, m) => { console.log((c ? 'ĐẠT  ' : 'HỎNG ') + id + ': ' + m); if (!c) process.exitCode = 1; }, shot = (n) => p.screenshot({ path: `${out}/${id}-${n}.jpg`, type: 'jpeg', quality: 80 });
await p.goto(pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), '../dist/index.html')).href + '#nocover'); await p.waitForFunction(() => window.__game?.ready); await p.evaluate((i) => { __game.step(0); __game.begin(i); }, id);
const st = (dt) => p.evaluate((d) => { __game.step(d); const q = __game.page, K = q?.K, P = q?.player; if (!K) return { cur: __game.cur, sheet: document.querySelector('#sheet.on h1')?.textContent || '' }; const h = K.hint?.(), R = K.rings?.find((n) => n.res === null);
  return { cur: __game.cur, sheet: document.querySelector('#sheet.on h1')?.textContent || '', story: !!document.querySelector('#story.on'), ph: K.G.phase, n: K.G.n, x: P.x, z: P.z, hp: P.hp, ctl: P.control, face: P.A.face, t: q.stage.t, h: h && { x: h.x, z: h.z, near: h.near, act: h.act, face: h.face }, beat: R ? [Math.abs(R.u - 1) < 0.09, Math.hypot(P.x - R.x, P.z - R.z) < 2.9] : null, m: q.fx.marks.filter((m) => !m.done && !m.gold).map(({ x, z, w, d, r }) => ({ x, z, w: w || r * 2, d: d || r * 2 })) }; }, dt);
const held = new Set(), hold = async (w) => { for (const k of [...held]) if (!w.has(k)) { await p.keyboard.up(k); held.delete(k); } for (const k of w) if (!held.has(k)) { await p.keyboard.down(k); held.add(k); } };
let s = await st(0.1), min = 5, last = '', dt = 0.1, t = 0; const t0 = Date.now();
for (let i = 0; i < 4000; i++) {
  s = await st(dt); if (s.cur !== id || s.sheet) break; min = Math.min(min, s.hp ?? 5); t = s.t; const key = `${s.ph}${s.n}`; if (s.ph && key !== last && s.ph !== 'intro') { last = key; await shot(key); }
  if (s.story) { if (i % 3 === 0) await p.keyboard.press('Enter'); continue; } if (!s.ctl) { await hold(new Set()); continue; } if (lose) continue;
  let w = new Set(), act = false; const inn = s.m.filter((m) => Math.abs(s.x - m.x) < m.w / 2 + 0.6 && Math.abs(s.z - m.z) < m.d / 2 + 0.6);
  if (inn.length) { const m = inn[0]; if (m.w > 20) w.add(s.z > 2.6 ? 'KeyW' : 'KeyS'); else { w.add(s.x > 14 ? 'KeyA' : s.x < -14 ? 'KeyD' : s.x >= m.x ? 'KeyD' : 'KeyA'); if (i % 5 === 0) w.add('KeyK'); } }
  else if (s.beat?.[1]) { act = s.beat[0]; }
  else if (s.h) { const e = Math.min(0.5, s.h.near), dx = s.h.x - s.x, dz = s.h.z - s.z; if (Math.hypot(dx, dz) > s.h.near) { if (Math.abs(dx) > e * 0.6) w.add(dx > 0 ? 'KeyD' : 'KeyA'); if (Math.abs(dz) > e * 0.6) w.add(dz > 0 ? 'KeyS' : 'KeyW'); } else if (s.h.act) { const f = s.h.face === undefined ? 0 : Math.sign(s.h.face - s.x); if (f && f !== s.face) w.add(f > 0 ? 'KeyD' : 'KeyA'); else act = i % 4 === 0; } }
  dt = s.beat ? 0.05 : 0.1; await hold(w); if (act) await p.keyboard.press('Space');
}
await hold(new Set()); await shot('cuoi'); const order = await p.evaluate(() => __game.BOOK.map((q) => q.id)), nx = order[order.indexOf(id) + 1];
if (lose) { ok(s.sheet && s.cur === id, `đứng yên thì thua sau ${t.toFixed(0)}s, tờ "${s.sheet}"`); await p.waitForTimeout(700); await p.keyboard.press('Enter'); s = await st(4); ok(!s.sheet && s.hp === 5, 'chơi lại được'); }
else ok(s.cur === nx || (s.sheet && s.ph === 'done'), `xong sau ${t.toFixed(0)}s, sức thấp nhất ${min}, sang "${s.sheet || s.cur}" (n=${s.n}, ${s.ph})`);
ok(!errs.length, 'không lỗi console ' + [...new Set(errs)].slice(0, 3).join(' | ')); console.log('  ', id, ((Date.now() - t0) / 1000).toFixed(0), 'giây máy'); await b.close();
