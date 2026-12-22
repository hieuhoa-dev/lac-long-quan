// Khung chung cho mọi trang chơi: sân khấu, người chơi, lời kể mở trang, mục tiêu, mũi tên nhắc, lối sang trang, thua thì gập lại.
import { createStage } from '../engine/stage.js';
import { createFx } from '../engine/fx.js';
import { createPlayer } from './player.js';
import { createRunner, tween } from './script.js';
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { milestone } from '../art/land.js';
import { T } from '../text/vi.js';

export function createPage({ cv, input, audio, hud, onWin, onLose, skipIntro = false, mem = {} }, o) {
  const stage = createStage(cv, { id: o.id, across: 45, ...o.stage }), fx = createFx(stage), jobs = createRunner(), r = P2.rng(o.seed || 404);
  o.print(stage);
  const B = o.bounds, G = { phase: 'intro', over: false, n: 0, max: o.goal?.max || 0 };
  stage.walk.add({ heightAt: (x, z) => (x > B.x0 && x < B.x1 && z > B.z0 && z < B.z1 ? 0 : null) }); stage.walk.block(() => true);
  const K = { stage, fx, jobs, r, G, B, input, audio, hud, mem, skipIntro, hint: null, helpAfter: o.helpAfter ?? 9, ticks: [] };
  K.put = (a, q) => stage.piece(...a, q);
  /** Nhiều thẻ cùng loại: [[x, z, ...tham số hình], ...] */
  K.scatter = (art, list, q = {}) => list.map(([x, z, ...a]) => K.put(art(...a), { x, z, ...q }));
  K.solid = (x, z, rad) => stage.walk.solid(x, z, rad);
  K.player = createPlayer({ stage, input, fx, audio, at: { x: o.start[0], y: 0, z: o.start[1] }, carries: o.carries || [], onHurt: (hp) => hud.hearts(hp, 5), onDown: () => K.lose() });
  K.player.onUse = () => false;
  const said = {};
  K.tip = (s, sec = 3.8) => hud.say(s, sec); K.once = (s, sec) => { if (!said[s]) { said[s] = 1; K.tip(s, sec); } };
  K.warn = (m) => fx.mark({ y: 0.02, ...m });
  K.near = (x, z, d) => Math.hypot(K.player.x - x, K.player.z - z) < d;
  K.clampX = (x, m = 1.5) => Math.max(B.x0 + m, Math.min(B.x1 - m, x)); K.clampZ = (z, m = 1) => Math.max(B.z0 + m, Math.min(B.z1 - m, z));
  let idleT = 0; K.goal = (n = G.n + 1) => { G.n = n; idleT = 0; hud.irons(n); }; K.progress = () => { idleT = 0; };
  /** Hồi một phần sức ở mỗi mốc để người mới chơi không phải làm lại nhiều. */
  K.heal = () => { const P = K.player; if (P.hp < 5 && !P.down) { P.hp++; hud.hearts(P.hp, 5); fx.burst(P.x, 3, P.z, ['#e6b64a', '#fff0b8'], { n: 10, v: 3, up: 5 }); } };
  K.glow = (g, x, y, z, q, a, c = '255,170,70') => { const [sx, sy, k] = stage.proj(x, y, z), R = q * stage.S * k, gr = g.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(sx - R, sy - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; };
  K.lose = () => { if (G.over) return; G.over = true; G.phase = 'lost'; input.release(); jobs.clear(); fx.clear(); K.player.pull = [0, 0]; audio.stop(); hud.say('', 0); jobs.run((function* () { stage.raise(K.player.A.root, false); yield 1.1; for (const p of stage.pieces) p.manual = p.spring.p < 0.1; stage.setOpen(false); yield 1.5; onLose(); })()); };
  /** Gập trang rồi sang trang sau. */
  K.turn = function* () { G.over = true; G.phase = 'done'; K.player.control = false; input.release(); hud.say('', 0); hud.bossName(false); fx.clear(); for (const p of stage.pieces) p.manual = p.spring.p < 0.1; stage.raise(K.player.A.root, false, 0.25); yield stage.setOpen(false); onWin(); };
  const post = o.exit === false ? null : K.put(milestone(), { x: B.x1 - 0.4, z: o.exit ?? 0.5, manual: true, sharp: true });
  K.exit = function* (line = T.goRight) {
    G.phase = 'exit'; stage.raise(post, true); audio.good(); K.tip(line, 99); const z = post.z + 1.8, x = B.x1 - 1.4, m = fx.mark({ x, z, r: 1.7, y: 0.02, dur: 1e9, gold: true }); K.hint = () => ({ x, z, near: 1.2 });
    yield () => K.near(x, z, 1.75); m.done = true; K.player.control = false; K.player.A.face = 1; const x0 = K.player.A.x; yield* tween(0.5, (u) => { K.player.A.x = x0 + u * 3; }); yield* K.turn();
  };
  /** Người dân: một thẻ giấy đi lắc lư; gọi folk.go([[x, z], ...]) để đi theo đường. */
  K.folk = (art, q = {}) => { const p = K.put(art, { sharp: true, ...q }), F = { p, path: [], loop: false, v: 2.2, w: 0, bow: 0, line: q.line, talked: false, go(path, loop = false, v = 2.2) { F.path = path.map((a) => [...a]); F.loop = loop; F.v = v; return F; }, get done() { return !F.path.length; } }; K.ticks.push((dt) => {
    if (F.path.length && p.spring.p > 0.7) { const [x, z] = F.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d < 0.12) { const a = F.path.shift(); if (F.loop) F.path.push(a); } else { const s = Math.min(d, F.v * dt); p.x += dx / d * s; p.z += dz / d * s; F.w += s; if (Math.abs(dx) > 0.1) p.flip += (Math.sign(dx) - p.flip) * Math.min(1, dt * 14); if (Math.abs(p.flip) < 0.25) p.flip = 0.25 * Math.sign(dx || 1); } p.rot = Math.sin(F.w * 3.2) * 0.07; }
    else p.rot *= Math.exp(-dt * 8);
    if (F.line && !F.talked && K.player.control && K.near(p.x, p.z, 2.8)) { F.talked = true; K.tip(F.line, 5); audio.talk(); } }); return F; };
  /** Dựng trang, đọc lời kể (bỏ qua khi chơi lại), rồi chạy kịch bản của trang. */
  K.play = (script) => jobs.run((function* () {
    audio.play(...(o.music || [])); const wait = stage.setOpen(true); hud.setup(o.goal || {}); hud.show(true); hud.calm(!!o.calm); hud.hearts(5, 5); hud.irons(0); if (!skipIntro) hud.banner(o.kicker, o.title); yield wait - 0.4;
    if (!skipIntro) for (const s of o.story || []) yield hud.story(s);
    if (o.goal) hud.bossName(true); G.phase = 'fight'; K.player.control = true; input.clear(); if (o.tip) K.tip(o.tip, 6); yield* script(K);
  })());
  stage.onFlap = (q) => audio.flap(q);
  const HB = { t: 0 };
  stage.onUpdate((dt, t) => { jobs.update(dt); K.player.update(dt); for (const f of K.ticks) f(dt, t); fx.update(dt); idleT += dt; HB.t = t; hud.near(!!K.canUse?.()); });
  stage.layers.push({ z: B.z0 - 0.5, under: (g) => { fx.drawMarks(g); } });
  // mũi tên giấy nhắc chỗ cần tới, chỉ hiện khi người chơi lúng túng một lúc
  stage.overlays.push((g) => { const h = K.player.control && idleT > K.helpAfter && K.hint?.(); if (!h || K.near(h.x, h.z, 2)) return; const [x, y, k] = stage.proj(h.x, (h.y ?? 4.2) + Math.sin(HB.t * 4) * 0.25, h.z), s = stage.S * k * 0.62; g.translate(x, y); for (const [d, c] of [[s * 0.12, P2.rgba(stage.shadowColor, 0.4)], [0, '#e6b64a']]) { g.fillStyle = c; g.strokeStyle = '#5d3a16'; g.lineWidth = s * 0.1; g.beginPath(); g.moveTo(d, s * 0.9 + d); g.lineTo(s * 0.8 + d, -s * 0.15 + d); g.lineTo(s * 0.32 + d, -s * 0.15 + d); g.lineTo(s * 0.32 + d, -s * 0.9 + d); g.lineTo(-s * 0.32 + d, -s * 0.9 + d); g.lineTo(-s * 0.32 + d, -s * 0.15 + d); g.lineTo(-s * 0.8 + d, -s * 0.15 + d); g.closePath(); g.fill(); if (!d) g.stroke(); } });
  K.finish = () => { stage.overlays.push((g) => fx.draw(g)); return { stage, fx, G, K, player: K.player, update: stage.update, render: stage.render, resize: stage.resize, dispose() { jobs.clear(); fx.clear(); audio.stop(); stage.dispose(); } }; };
  return K;
}
export { tween, P2 };
