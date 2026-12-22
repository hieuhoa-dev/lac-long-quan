// Chương 3: Mộc tinh ở Phong Châu. Gỡ rễ cứu người, giữ lửa qua đêm, rồi trận trăm ngày phải gọi cha hợp sức.
import { createPage, tween } from '../game/page.js';
import { lob, sweep, erupt, beat, useRings } from '../game/attacks.js';
import * as A from '../art/land.js';
import * as W from '../art/moctinh.js';
import { drum, brazier, flame } from '../art/sea.js';
import { FOREST, WOOD, WOOD_BEAT } from '../engine/audio.js';
import { T } from '../text/vi.js';
const BARK = ['#7b4a5e', '#50304a', '#a56a72'], LEAF = ['#7a6db0', '#4b4a8c', '#a9c09a', '#e0c48a'], SPARK = ['#ffd66b', '#ff8a2a', '#e2421d', '#fbf0d6'], GOLD = ['#ecc65a', '#fff0b8', '#dba63f'];
const forest = { ground: '#3f5a68', shadow: '#1e1a3c', shadowA: 0.52 };
function woods(K, gap = false) {
  K.scatter(W.tree, [[-23, -6, 1, 9], [-17, -10, 2, 8.4, '#5a4a92'], ...(gap ? [] : [[-9.5, -12.5, 3, 8], [-2, -14, 4, 7.6, '#5a4a92'], [6, -12.6, 5, 8]]), [15.5, -10, 6, 8.6, '#5a4a92'], [22.5, -6, 7, 9.2]], { sway: 0.4 });
  K.scatter(W.tree, [[-24.5, 8.5, 8, 5.4, '#34336b'], [24.6, 8.8, 9, 5.6, '#34336b']], { sway: 0.4 });
  K.scatter(W.fern, [[-20, -3.4, 1], [-13, -6.4, 2], [12, -6.2, 1], [20.5, -2.6, 2], [-17, 12.2, 1], [-9.5, 13.4, 2], [-1, 12.8, 1], [7, 13.6, 2], [14.5, 12.4, 1], [20, 13.8, 2]], { sway: 1 }); K.scatter(A.boulder, [[-6, -8.4, 4, 3, 1.8, '#6a7a86'], [18.4, 11.8, 5, 3, 1.7, '#6a7a86'], [-21, 13.6, 6, 3.4, 2, '#6a7a86']]);
}
/** Gốc cây con nhảy lò cò theo người; hai nhát là bật gốc. */
function stumps(K, at) {
  const { stage, player, fx, audio } = K, list = at.map(([x, z], i) => ({ p: K.put(W.stump(), { x, z, sharp: true }), x, z, hp: 2, wait: 2 + i * 0.7, hop: 0, vx: 0, vz: 0, stunT: 0 }));
  K.ticks.push((dt) => { for (const s of list) { if (s.hp <= 0 || K.G.phase !== 'fight') continue; const p = s.p; s.stunT -= dt; if (s.hop > 0) { s.hop -= dt; const u = 1 - s.hop / 0.42; p.x = K.clampX(p.x + s.vx * dt); p.z = K.clampZ(p.z + s.vz * dt); p.y = Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 0.9; p.rot = Math.sin(u * 6) * 0.1; if (s.hop <= 0) p.y = 0; } else if (s.stunT <= 0 && (s.wait -= dt) <= 0) { const dx = player.x - p.x, dz = player.z - p.z, d = Math.hypot(dx, dz) || 1; if (d < 8.5) { s.vx = dx / d * 4.2; s.vz = dz / d * 4.2; s.hop = 0.42; p.flip = dx > 0 ? 1 : -1; } s.wait = 0.75; } if (s.stunT <= 0 && K.near(p.x, p.z, 1.1)) player.hurt(p.x); } });
  return { list, hit(x, z) { for (const s of list) if (s.hp > 0 && Math.hypot(s.p.x - x, s.p.z - z) < 2.1) { s.hp--; s.p.hit = 0.9; s.stunT = 0.9; audio.chop(); fx.burst(s.p.x, 1, s.p.z, [...BARK, '#7a6db0'], { n: 10 }); s.p.x = K.clampX(s.p.x + Math.sign(s.p.x - player.x || 1) * 1.6); s.p.y = 0; s.hop = 0; if (s.hp <= 0) stage.raise(s.p, false, 0.05); return true; } return false; } };
}

export function createGrove(ctx) {
  const V = T.ch3, K = createPage(ctx, { id: 'ch3a', stage: forest, print: W.printForest, start: [-15.5, 2.5], bounds: { x0: -19, x1: 19, z0: -4, z1: 8.8 }, exit: 1, kicker: V.kicker, title: V.title, story: V.story1, tip: V.tip1, goal: { name: V.goal1, icon: 'person', max: 4 }, music: [FOREST] });
  woods(K); const { stage, player, r, audio, fx } = K;
  const cranes = [[-12, -4.8], [-9.6, -5.4], [2, -5.2], [14.6, -5]].map(([x, z], i) => K.folk(W.crane(), { x, z, sway: 0.2 }).go([[x + 1.8, z - 0.4], [x - 1, z + 0.2]], true, 0.5 + i * 0.1)); K.put(A.house(5.4, 4.4, true, '#8a7a5a', '#8a6a5a'), { x: 8, z: -5.4 }); stage.walk.wall(5.8, -4.9, 10.2, -4.9, { r: 0.4 });
  const looks = [['#a5603a', 'non'], ['#c8902f', 'cut', 0.72], ['#8f3a4a', 'long', 0.96], ['#6d5a78', 'bui', 0.98, true]], held = [[-8, 0.2], [-1.4, 6], [5.4, 0.6], [12.6, 5.4]].map(([x, z], i) => { K.solid(x, z, 1); return { x, z, i, hp: 3, f: K.folk(A.person(...looks[i]), { x, z }), c: K.put(W.tangle(), { x, z: z + 0.1, sharp: true, scale: i === 1 ? 0.55 : 0.78 }) }; }), imps = stumps(K, [[-3, 1.4], [7.4, 5], [14, 0.4]]);
  player.onSwing = (x, z) => {
    if (imps.hit(x, z)) { K.once(V.imp, 3); return; }
    for (const c of held) if (c.hp > 0 && Math.hypot(c.x - x, c.z - z) < 2.2) { c.hp--; c.c.hit = 0.8; audio.chop(); K.progress(); fx.burst(c.x, 1, c.z + 0.3, BARK, { n: 10 }); if (c.hp <= 0) { stage.raise(c.c, false); K.goal(); audio.good(); K.tip(V.free[c.i], 3.6); stage.walk.solids.splice(stage.walk.solids.findIndex((s) => s.x === c.x && s.z === c.z), 1); K.jobs.run((function* () { yield 0.8; c.f.go([[-18.8, 2.5 + c.i * 0.6]], false, 5.2); yield () => c.f.done; stage.raise(c.f.p, false); })()); } return; }
  };
  K.hint = () => { const c = held.filter((q) => q.hp > 0).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]; return c && { x: c.x - 1.7, z: c.z + 0.4, near: 0.7, act: true, face: c.x }; };
  K.play(function* () { K.jobs.run((function* () { yield 5; K.tip(V.root, 4); while (K.G.n < 4) { yield* erupt(K, { x: K.clampX(player.x), z: K.clampZ(player.z), art: W.spikes(), cols: BARK, dur: 1.2 }); yield 2.6 - K.G.n * 0.25; } })()); yield () => K.G.n >= 4; yield 2; yield* K.exit(V.done1); });
  return K.finish();
}

export function createNight(ctx) {
  const V = T.ch3, K = createPage(ctx, { id: 'ch3b', stage: forest, print: W.printForest, start: [-14, 4.4], bounds: { x0: -19, x1: 19, z0: -4, z1: 8.8 }, carries: ['torch'], exit: 1.4, title: V.title2, story: V.story2, tip: V.tip2, goal: { name: V.goal2, icon: 'torch', max: 5 }, music: [FOREST] });
  woods(K); const { stage, player, r, audio, fx, G } = K, BURN = 10;
  const hearth = { x: -15.5, z: 1 }; K.put(brazier(), hearth); K.solid(hearth.x, hearth.z, 1); const fl = [['#e2521f', '#ffb03a', 1.6], ['#f0852a', '#ffe08a', 1.2]].map(([a, b, h], i) => K.put(flame(a, b, h), { x: hearth.x + (i ? 0.3 : -0.2), z: hearth.z + 0.02, y: 1.55, float: true, sharp: true, base: false }));
  K.folk(A.person('#6d5a78', 'bui', 0.98, true), { x: -17.4, z: 3.2, line: V.folk2[0] }); K.folk(A.person('#8f3a4a', 'long', 0.96), { x: -12.6, z: -1.8, line: V.folk2[1] });
  const posts = [[-7.4, 5.6], [-3.4, -1.2], [4.4, 5.4], [8.2, -1.6], [14.4, 4.6]].map(([x, z]) => { K.solid(x, z, 0.5); return { x, z, lit: false, a: 0, off: K.put(W.post(false), { x, z, sharp: true }), on: K.put(W.post(true), { x, z: z + 0.01, sharp: true, manual: true }) }; }), imps = stumps(K, [[0.6, 2], [10.6, 1.8]]);
  let burn = 0; const atFire = () => K.near(hearth.x, hearth.z, 3);
  const nearPost = () => posts.find((p) => !p.lit && K.near(p.x, p.z, 2.5));
  const light = (p) => { p.lit = true; stage.raise(p.off, false); stage.raise(p.on, true, 0.05); audio.fire(); audio.chime(); fx.burst(p.x, 3.4, p.z, SPARK, { n: 20, v: 4, up: 6 }); burn = BURN; K.goal(); K.heal(); K.tip(V.lit(G.n), 2.4); };
  player.onUse = () => { if (player.carry) return false; if (!atFire()) return false; player.carry = 'torch'; burn = BURN; audio.fire(); K.progress(); K.once(V.carry, 4); return true; }; K.canUse = () => (!player.carry && atFire()) || !!(player.carry && nearPost());
  player.onThrow = () => { const p = nearPost(); if (p) light(p); else { player.A.swing(); audio.slash(); imps.hit(player.x + player.A.face * 1.4, player.z); } }; player.onSwing = (x, z) => { imps.hit(x, z); };
  const lights = () => { const l = [[hearth.x, 1.6, hearth.z, 6.2]]; for (const p of posts) if (p.a > 0.02) l.push([p.x, 3, p.z, 6.8 * p.a]); if (player.carry) l.push([player.x, 2.6, player.z, 3.4 + 1.8 * Math.min(1, burn / 5)]); else l.push([player.x, 1.8, player.z, 2.6]); return l; };
  const safe = () => atFire() || posts.some((p) => p.lit && K.near(p.x, p.z, 4.6));
  K.ticks.push((dt, t) => { for (const p of posts) p.a += ((p.lit ? 1 : 0) - p.a) * Math.min(1, dt * 3); for (const [i, f] of fl.entries()) { f.flip = 0.85 + Math.sin(t * 9 + i * 2) * 0.16; f.scale = 0.92 + Math.sin(t * 12 + i * 3) * 0.1; } if (player.carry) { burn -= dt; const q = nearPost(); if (q && K.near(q.x, q.z, 1.7)) light(q); if (burn <= 0) { player.carry = null; audio.sizzle(); K.tip(V.out, 3.4); } } });
  // màn đêm: một tờ giấy thẫm khoét lỗ ở chỗ có lửa
  const dk = stage.mk(480, 270), dx = dk.getContext('2d'); let dawn = 0;
  stage.overlays.unshift((g) => { const w = g.canvas.width, k = dk.width / w; dx.globalCompositeOperation = 'source-over'; dx.clearRect(0, 0, 480, 270); dx.fillStyle = `rgba(14,14,42,${0.84 * (1 - dawn)})`; dx.fillRect(0, 0, 480, 270); dx.globalCompositeOperation = 'destination-out'; for (const [x, y, z, q] of lights()) { const [sx, sy, d] = stage.proj(x, y, z), R = q * stage.S * d * k * (1 + Math.sin(stage.t * 9 + x) * 0.015), gr = dx.createRadialGradient(sx * k, sy * k, R * 0.2, sx * k, sy * k, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,.72)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 480, 270); } g.imageSmoothingEnabled = true; g.drawImage(dk, 0, 0, w, g.canvas.height); });
  const eyes = Array.from({ length: 11 }, () => [(r() - 0.5) * 42, -4 - r() * 6, r() * 9]).concat([[-12, 11, 2], [2, 11.5, 5], [13, 11, 7]]);
  stage.overlays.push((g) => { for (const [x, y, z, q] of lights()) if (q > 4) K.glow(g, x, y, z, q * 0.8, 0.2, '255,150,70'); for (const [x, z, o] of eyes) { const b = Math.sin(stage.t * 0.9 + o) > -0.6 ? 1 : 0; if (!b || dawn > 0.3 || lights().some((l) => Math.hypot(l[0] - x, l[2] - z) < l[3] + 0.8)) continue; const [sx, sy, k] = stage.proj(x, 1.6, z), s = stage.S * k; g.fillStyle = '#d8e05a'; for (const d of [-0.28, 0.28]) { g.beginPath(); g.ellipse(sx + d * s, sy, 0.15 * s, 0.09 * s, d, 0, 7); g.fill(); } } });
  K.hint = () => { if (!player.carry) return { x: hearth.x + 1.8, z: hearth.z + 1, near: 0.9, act: true }; const p = posts.filter((q) => !q.lit).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]; return p && { x: p.x - 1, z: p.z + 0.7, near: 0.5, y: 5 }; };
  K.play(function* () { K.jobs.run((function* () { yield 7; while (G.n < 5) { if (!safe()) { K.once(V.dark, 4); yield* erupt(K, { x: K.clampX(player.x), z: K.clampZ(player.z), art: W.spikes(), cols: BARK, dur: 1.25 }); yield 2.4; } else yield 0.4; } })()); yield () => G.n >= 5; player.carry = null; player.onUse = () => false; K.canUse = null; audio.good(); K.jobs.run(tween(3, (u) => { dawn = u; })); yield 2.4; yield* K.exit(V.done2); });
  return K.finish();
}

export function createWoodBoss(ctx) {
  const V = T.ch3, mem = ctx.mem, second = !!mem.father, K = createPage(ctx, { id: 'ch3c', stage: forest, print: W.printForest, start: [0, 6], bounds: { x0: -18, x1: 18, z0: -2.6, z1: 8.8 }, exit: false, title: V.boss, story: V.story3, goal: { name: V.day(1), max: 0 }, music: [], helpAfter: 8 });
  woods(K, true); useRings(K); const { stage, player, r, audio, fx, G } = K;
  const wood = W.createWood(stage, { x: 0, y: 0, z: -4.6 }); stage.walk.wall(-3.6, -3.4, 3.6, -3.4, { r: 0.8 });
  const roots = [[-10.5, -0.4], [-5.6, -1.9], [5.6, -1.9], [10.5, -0.4]].map(([x, z], i) => ({ x, z, hp: 2, up: false, p: K.put(W.root(i % 2), { x, z, sharp: true, manual: true }) }));
  const king = W.createKing(stage, { x: -13.4, y: 0, z: 3.4 }), dr = { x: 9.4, z: 4.6 }, dp = K.put(drum(), { ...dr, sharp: true, manual: true, scale: 1.45 });
  K.ticks.push((dt, t) => { wood.animate(dt); king.animate(dt); for (const q of roots) { q.p.rot = Math.sin(t * 1.6 + q.x) * 0.05 * (1 - king.cast) + king.cast * Math.sin(t * 24 + q.x) * 0.02; } });
  let round = second ? 2 : 1, day = 1, weak = false, cuts = 0, cutN = 0; const show = (q, up = true, w = 0) => { q.up = up; q.hp = 2; stage.raise(q.p, up, w); };
  const hurt = player.hurt; player.hurt = (...a) => { if (round === 1 && player.hp <= 1) { day = Math.max(day, 97); return false; } return round === 0 ? false : hurt(...a); };
  player.onSwing = (x, z) => {
    for (const q of roots) if (q.up && Math.hypot(q.x - x, q.z - z) < 2.5) { q.hp--; q.p.hit = 0.8; audio.chop(); fx.burst(q.x, 1.4, q.z + 0.3, BARK, { n: 12 }); if (q.hp <= 0) { cutN++; show(q, false); if (round === 1) { K.tip(V.regrow[Math.min(cutN - 1, 2)], 3); day += 4; K.jobs.run((function* () { yield 2.4; if (round === 1) { show(q); audio.puff(); fx.burst(q.x, 0.6, q.z, LEAF, { n: 14 }); } })()); } } return; }
    if (Math.abs(x) < 4.6 && z < 0.4) { wood.hit(weak ? 0.9 : 0.25); if (weak) { cuts++; audio.chop(); stage.shake(0.18); fx.burst(x * 0.6, 2.6, -3.4, [...BARK, '#b9e07a'], { n: 18 }); } else { audio.clank(); K.once(V.hard, 3); } }
  };
  const under = () => erupt(K, { x: K.clampX(player.x), z: K.clampZ(player.z), art: W.spikes(), cols: BARK, dur: 1.15 });
  function* line(n) { const z = K.clampZ(player.z), dir = r() < 0.5 ? 1 : -1, l = []; for (let i = 0; i < n; i++) { l.push(K.jobs.run(erupt(K, { x: dir * (-14 + i * 28 / (n - 1)), z, r: 1.6, art: W.spikes(), cols: BARK, dur: 1.25 }))); yield 0.22; } yield () => l.every((j) => j.done); }
  function* seeds(n) { wood.rage = 1; const l = []; for (let i = 0; i < n; i++) { l.push(K.jobs.run(lob(K, { from: [(r() - 0.5) * 6, 9, -4], x: K.clampX(player.x + (i ? (r() - 0.5) * 9 : 0)), z: K.clampZ(player.z + (i ? (r() - 0.5) * 5 : 0)), art: W.seed(), up: W.spikes(), cols: LEAF, sound: 'thud', high: 4, dur: 1.25 }))); yield 0.4; } wood.rage = 0; yield () => l.every((j) => j.done); }
  function* leaves() { wood.rage = 1; audio.roar(); yield* sweep(K, { near: player.z > 3.1, arts: [W.gust(), W.gust()], cols: LEAF, dur: 1.45, v: 16, sound: 'dash' }); wood.rage = 0; }
  /** Hiệp một: rễ mọc lại mãi, ngày trôi tới trăm. */
  function* first() {
    for (const [i, q] of roots.entries()) show(q, true, i * 0.15); K.tip(V.tipRoots, 5); K.hint = () => { const q = roots.find((a) => a.up); return q && { x: q.x, z: q.z + 1.9, near: 0.9, act: true, y: 5.2 }; };
    K.jobs.run((function* () { while (round === 1) { day = Math.min(100, day + 0.6); K.hud.name(V.day(Math.floor(day))); yield 0.25; } })()); let n = 0;
    while (day < 100) { yield* [under, () => seeds(3), under, leaves][n++ % 4](); yield 0.7; }
    round = 0; K.hint = null; K.hud.name(V.day(100)); player.control = false; K.input.release(); fx.clear(); audio.roar(); wood.rage = 1; stage.shake(0.4); for (const q of roots) if (!q.up) show(q); yield 1.6; wood.rage = 0;
    for (const [i, s] of V.call.entries()) { if (i === 1) { stage.raise(king.root, true); audio.good(); fx.burst(king.x, 1.5, king.z, GOLD, { n: 30, up: 9 }); } if (i === 2) { stage.raise(dp, true); audio.thud(); } yield K.hud.story(s); } mem.father = true;
  }
  /** Cha giữ rễ, con đánh trống: đủ bốn nhịp thì yêu tinh hoảng loạn. */
  function* together() {
    king.cast = 1; king.face = 1; audio.drum(0.8); fx.burst(king.x + 1, 4, king.z, GOLD, { n: 16 }); K.tip(V.toDrum, 99); K.progress(); K.hint = () => (weak ? { x: 0, z: -1.7, near: 1, act: true, y: 6, up: true } : { x: dr.x - 1.9, z: dr.z + 0.7, near: 0.9 }); const m = fx.mark({ x: dr.x - 1.9, z: dr.z + 0.7, r: 1.4, y: 0.02, dur: 1e9, gold: true });
    for (;;) {
      yield () => K.near(dr.x, dr.z, 3); K.tip(V.rhythm, 99); let ok = 0, miss = 0;
      while (ok < 4) { const good = yield* beat(K, { x: dr.x, y: 2.1, z: dr.z, reach: 3.2, lead: G.n === 2 ? 0.95 : 1.1, win: miss > 2 ? 0.36 : 0.27, r: 1.7 }); if (good) { ok++; audio.drum(1.5, 0, 80); audio.drum(1, 0.02, 120); dp.hit = 0.9; stage.shake(0.16); wood.fear = ok / 4; fx.burst(dr.x, 2.6, dr.z, GOLD, { n: 16 }); K.tip(V.beats[ok - 1], 99); } else { miss++; audio.puff(); if (K.near(dr.x, dr.z, 3.2)) K.tip(V.miss, 99); } yield 0.3; }
      for (const q of roots) { q.up = false; stage.raise(q.p, false, r() * 0.3); } wood.fear = 1; weak = true; cuts = 0; audio.roar(); K.tip(V.strike, 99); K.progress(); const end = stage.t + 14; yield () => cuts >= 3 || stage.t > end; weak = false; if (cuts >= 3) break; wood.fear = 0; K.tip(V.again, 4);
    }
    m.done = true; K.hint = null; king.cast = 0; wood.fear = 0; stage.shake(0.45); audio.thud(); fx.burst(0, 4, -3.4, [...BARK, ...LEAF], { n: 44, v: 11, up: 10 }); K.goal(); K.heal(); K.tip(V.hits[G.n - 1], 3.6);
  }
  function* flee() {
    round = 0; G.phase = 'flee'; player.control = false; K.input.release(); wood.fear = 1; yield 1.6; audio.roar(); fx.burst(0, 3, -3, [...LEAF, '#b9e07a'], { n: 50, v: 12, up: 12 }); stage.raise(wood.root, false, 0.1); const s = K.put(W.spirit(), { x: 0, z: -2, sharp: true, manual: true }); stage.raise(s, true); yield 0.9; K.tip(V.flee, 99); s.flip = -1;
    const x1 = -23, z1 = 13; for (let i = 0; i < 8; i++) { const x0 = s.x, z0 = s.z; yield* tween(0.34, (u) => { s.x = x0 + (x1 / 8) * u; s.z = z0 + ((z1 + 2) / 8) * u; s.y = Math.sin(u * Math.PI) * 1.8; s.rot = Math.sin(u * 6) * 0.12; }, (u) => u); audio.drum(0.8, 0, 70 + i * 4); fx.burst(s.x, 0.3, s.z, LEAF, { n: 6 }); player.A.face = -1; if (i === 4) K.tip(V.name, 99); } stage.raise(s, false);
    yield 2.8; king.face = 1; audio.good(); K.tip(V.last, 99); yield 4.2; yield* K.turn();
  }
  K.play(function* () {
    stage.raise(wood.root, true); yield 0.8; audio.roar(); stage.shake(0.35); fx.burst(0, 5, -3.6, LEAF, { n: 40, up: 10 }); yield 1; audio.play(WOOD, WOOD_BEAT);
    if (round === 1) yield* first(); else { stage.raise(king.root, true); stage.raise(dp, true, 0.2); for (const q of roots) show(q, true, 0.2); yield 0.8; }
    K.hud.setup({ name: V.boss, icon: 'drum', max: 3, label: V.drums }); K.goal(0); player.hp = 5; K.hud.hearts(5, 5); round = 2; G.phase = 'fight'; player.control = true; K.input.clear(); K.tip(V.round2, 4);
    while (G.n < 3) { yield 1; for (const q of roots) if (!q.up) show(q, true, r() * 0.4); yield* under(); if (G.n > 0) yield* line(6); yield* seeds(3 + G.n); yield 0.4; if (G.n > 0) yield* leaves(); if (G.n > 1) yield* under(); yield 0.5; yield* together(); }
    yield* flee();
  });
  return K.finish();
}
