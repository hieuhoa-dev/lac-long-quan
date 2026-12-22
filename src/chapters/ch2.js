// Chương 2: Hồ tinh ở Long Biên. Nhận kẻ giả dạng qua cái bóng, cứu người trong hang, rồi mở ba cửa nước phá hang.
import { createPage, tween } from '../game/page.js';
import { lob, sweep } from '../game/attacks.js';
import * as A from '../art/land.js';
import * as F from '../art/hotinh.js';
import { wave, crest } from '../art/sea.js';
import { AUTUMN, FOX, FOX_BEAT, FOREST } from '../engine/audio.js';
import { T } from '../text/vi.js';
const LEAF = ['#c8452a', '#e0702c', '#f3d489', '#8f2a1c'], FUR = ['#d9622b', '#f7ead0', '#a83c1c', '#f0c24a'], FIRE = ['#ffd66b', '#f7b54a', '#e0522c', '#c8361f'], DUST = ['#c98a62', '#a96a4e', '#e0a878'], WATER = ['#f3ead0', '#7cc0c4', '#2f6788'];

export function createFields(ctx) {
  const V = T.ch2, K = createPage(ctx, { id: 'ch2a', stage: { ground: '#cf9444', shadow: '#5a2414', cast: [0.42, 1.0], shadowA: 0.66 }, print: F.printFields, start: [-15.5, 2], bounds: { x0: -19, x1: 19, z0: -4.6, z1: 9 }, exit: 1, kicker: V.kicker, title: V.title, story: V.story1, tip: V.tip1, goal: { name: V.goal1, icon: 'fox', max: 3 }, music: [AUTUMN], helpAfter: 24 });
  const { stage, player, r, audio, fx } = K;
  K.scatter(F.maple, [[-21, -7, 1, 7, '#c8452a'], [-13, -9.4, 2, 6, '#e0852e'], [6, -9.6, 3, 6.2, '#c8452a'], [20.5, -7.4, 4, 7.2, '#d9632b'], [-23.5, 8, 5, 5, '#e0852e'], [24, 7, 6, 5.2, '#c8452a']], { sway: 0.7 }); K.put(F.caveMouth(), { x: 13.5, z: -9.4 });
  K.scatter(A.house, [[-7, -6.4, 6, 4.8, false, '#c9873a'], [0.6, -7.4, 5.4, 4.3, false, '#b5762f']]); K.scatter(F.stook, [[-17, -4.9, 1], [-11.6, -5.4, 2], [4.6, -5.2, 1], [8.4, -5.6, 2], [-16, 11.4, 1], [-9, 12.4, 2], [-2, 11.6, 1], [5, 12.6, 2], [12, 11.6, 1], [18, 12.4, 2]], { sway: 0.4 }); K.put(A.boulder(4, 3, 1.6, '#a99078'), { x: -20.6, z: 13.8 });
  // bảy người đi lại hát hò; ba người áo trắng/thường là cáo: chỉ cái bóng tố giác
  const looks = [['#f6eedc', 'long', 1, false, '#dba63f'], ['#f6eedc', 'long', 1, false, '#dba63f'], ['#a5603a', 'non'], ['#f6eedc', 'khan', 1, false, '#c98a34'], ['#3f7a78', 'long', 0.96], ['#8f3a4a', 'khan'], ['#c8902f', 'bui', 0.98, true]];
  const spots = [[-10, -1], [-4, 5.6], [-3, 0.4], [3, 3.2], [7.4, -1.6], [9, 6.4], [13.6, 2.4]], shade = stage.shadeOf(F.spyShade()), spies = new Set([1, 3, 4]);
  const men = looks.map((a, i) => { const [x, z] = spots[i], f = K.folk(A.person(...a), { x, z }); f.spy = spies.has(i); f.i = i; if (f.spy) f.p.shade = shade; f.go([[x + 2.4, z + 0.8], [x - 1.8, z + 1.2], [x + 0.4, z - 1]], true, 0.9 + (i % 3) * 0.25); return f; });
  const foxes = []; let scold = 0;
  player.onSwing = (x, z) => {
    for (const q of foxes) if (!q.out && Math.hypot(q.p.x - x, q.p.z - z) < 2.2) { q.out = true; q.p.hit = 1; audio.chop(); fx.burst(q.p.x, 1, q.p.z, FUR, { n: 18 }); return; }
    const f = men.filter((m) => !m.gone && Math.hypot(m.p.x - x, m.p.z - z) < 2.1).sort((a, b) => b.spy - a.spy)[0]; if (!f) return;
    if (f.spy) { f.gone = true; f.path = []; audio.puff(); f.p.hit = 1; fx.burst(f.p.x, 1.4, f.p.z, [...LEAF, '#f6eedc'], { n: 26 }); stage.raise(f.p, false); K.tip(V.reveal, 3); K.progress(); K.jobs.run(loose(f.p.x, f.p.z)); }
    else { audio.talk(); f.p.hit = 0.4; f.path = f.path.slice(); K.tip(V.scold[scold++ % V.scold.length], 3); }
  };
  function* loose(x, z) {
    const p = K.put(F.foxling(), { x, z, sharp: true, manual: true }), q = { p, out: false }; foxes.push(q); stage.raise(p, true, 0.1); yield 0.9;
    while (!q.out) {
      const tx = K.clampX(player.x), tz = K.clampZ(player.z), m = K.warn({ x: tx, z: tz, r: 1.6, dur: 1.15 }), x0 = p.x, z0 = p.z; p.flip = tx >= x0 ? 1 : -1; for (let t = 0; t < 0.95 && !q.out; t += 1 / 60) { p.rot = -Math.sin(t * 20) * 0.04; yield 0; } if (q.out) { m.done = true; break; }
      yield* tween(0.34, (u) => { p.x = x0 + (tx - x0) * u; p.z = z0 + (tz - z0) * u; p.y = Math.sin(u * Math.PI) * 2.2; p.rot = 0.3 - u * 0.5; }, (u) => u); p.y = 0; p.rot = 0; m.done = true; audio.step({}); fx.burst(p.x, 0.3, p.z, LEAF, { n: 8 }); if (!q.out && K.near(p.x, p.z, 1.7)) player.hurt(p.x - 1); for (let t = 0; t < 1.7 && !q.out; t += 1 / 60) yield 0;
    }
    K.goal(); K.tip(V.caught[K.G.n - 1], 3.4); const x1 = 21; p.flip = 1; yield* tween(0.9, (u) => { p.x += (x1 - p.x) * u * 0.2; p.y = Math.abs(Math.sin(u * 12)) * 0.8; }); stage.raise(p, false); foxes.splice(foxes.indexOf(q), 1);
  }
  K.hint = () => { const q = foxes.find((f) => !f.out); if (q) return { x: q.p.x - 1.6 * Math.sign(q.p.x - player.x || 1), z: q.p.z, near: 0.7, act: true, face: q.p.x, y: 2.6 }; const f = men.find((m) => m.spy && !m.gone); return f && { x: f.p.x - 1.5 * Math.sign(f.p.x - player.x || 1), z: f.p.z, near: 0.8, act: true, face: f.p.x }; };
  K.play(function* () { let a = true; K.jobs.run((function* () { yield 14; while (a && K.G.n < 3) { if (!K.G.n) K.tip(V.look, 5); yield 16; } })()); yield () => K.G.n >= 3; a = false; yield 2.4; yield* K.exit(V.done1); });
  return K.finish();
}

// bóng ngả về phía người xem để đọc được hình cái đuôi
const caveStage = { ground: '#6a3f46', shadow: '#2a0f20', cast: [0.22, 0.95], shadowA: 0.62 };
function rocks(K, back = true) {
  if (back) K.scatter(F.stalag, [[-22, -7, 1, 5, 6.4], [-16.5, -11, 2, 5, 6], [-8.5, -13, 3, 5, 5.2], [8.5, -13, 4, 5, 5.4], [16.5, -11, 5, 5, 6.2], [22, -7, 6, 5, 6.6]]);
  K.scatter(F.wall, [[-15, -15.5, 1], [0, -16.5, 2], [15, -15.5, 3]]); K.scatter(F.shroom, [[-18.6, -5.6, 1], [-11, -8.6, 2], [18.4, -5.4, 2], [11.4, -8.8, 1], [-15.6, 11.8, 2], [6, 12.2, 1], [17, 12.6, 2], [-5, 12.6, 1]]);
  K.scatter(F.stalag, [[-23.5, 3, 7, 3.4, 3.6], [23.5, 3, 8, 3.4, 3.8], [-20, 11.6, 9, 4, 3.6, '#6a3f46'], [-11, 13.8, 10, 4, 3, '#5a333f'], [0.5, 14.8, 11, 4, 2.6, '#6a3f46'], [11.5, 13.6, 12, 4, 3, '#5a333f'], [20.5, 11.4, 13, 4, 3.8, '#6a3f46']]);
}
export function createDen(ctx) {
  const V = T.ch2, K = createPage(ctx, { id: 'ch2b', stage: caveStage, print: F.printCave, start: [-15, 3], bounds: { x0: -18.5, x1: 18.5, z0: -3.6, z1: 8.6 }, exit: 1.2, title: V.title2, story: V.story2, tip: V.tip2, goal: { name: V.goal2, icon: 'person', max: 4 }, music: [FOREST] });
  rocks(K); const { stage, player, r, audio, fx } = K;
  K.scatter(F.stalag, [[-3.5, 1.6, 21, 2.4, 2.4], [6.2, 5.4, 22, 2.4, 2.2]]); K.solid(-3.5, 1.6, 1.1); K.solid(6.2, 5.4, 1.1);
  const cageArt = F.cage(); const folk = [['#a5603a', 'khan'], ['#3f7a78', 'long', 0.96], ['#c8902f', 'cut', 0.72], ['#6d5a78', 'bui', 0.98, true]], jail = [[-9, -1.4], [-7.4, 6.4], [2.4, -1.8], [12.2, 3.4]].map(([x, z], i) => { K.solid(x, z, 1.25); return { x, z, hp: 3, i, f: K.folk(A.person(...folk[i]), { x, z: z - 0.05 }), c: K.put(cageArt, { x, z: z + 0.1, sharp: true, holes: F.cageHoles }) }; });
  const fire = [[-6, 2.4, 3.6, 1.6], [0.6, 5, 3, 1.8], [7.6, 0.6, 3, 2.4], [12, 6.2, 3.4, 1.2]].map(([x, z, a, b], i) => ({ p: K.put(F.wisp(), { x, z, y: 0.5, sharp: true, base: false }), x, z, a, b, ph: i * 1.7, off: 0 }));
  player.onSwing = (x, z) => {
    for (const w of fire) if (w.off <= 0 && Math.hypot(w.p.x - x, w.p.z - z) < 2.1) { w.off = 5; stage.raise(w.p, false, 0.02); audio.puff(); fx.burst(w.p.x, 1.2, w.p.z, FIRE, { n: 14 }); K.once(V.wisp, 3); }
    for (const c of jail) if (c.hp > 0 && Math.hypot(c.x - x, c.z - z) < 2.3) { c.hp--; c.c.hit = 0.8; audio.chop(); K.progress(); fx.burst(c.x, 1.6, c.z + 0.3, ['#5d3524', '#c8452a'], { n: 10 }); if (c.hp <= 0) free(c); break; }
  };
  function free(c) { stage.raise(c.c, false); K.goal(); K.tip(V.free[c.i], 3.6); audio.good(); stage.walk.solids.splice(stage.walk.solids.findIndex((s) => s.x === c.x && s.z === c.z), 1); K.jobs.run((function* () { yield 0.9; c.f.go([[c.x, Math.min(8, c.z + 1.6)], [-18.6, 4.4]], false, 5.4); yield () => c.f.done; stage.raise(c.f.p, false); })()); }
  K.ticks.push((dt, t) => { for (const w of fire) { if (w.off > 0) { w.off -= dt; if (w.off <= 0 && K.G.phase === 'fight') stage.raise(w.p, true); } w.p.x = w.x + Math.sin(t * 0.9 + w.ph) * w.a; w.p.z = w.z + Math.cos(t * 0.75 + w.ph) * w.b; w.p.y = 0.55 + Math.sin(t * 3 + w.ph) * 0.25; w.p.rot = Math.sin(t * 6 + w.ph) * 0.09; if (w.off <= 0 && w.p.spring.p > 0.7 && K.G.phase === 'fight' && K.near(w.p.x, w.p.z, 1.15)) player.hurt(w.p.x); } });
  stage.overlays.push((g) => { for (const w of fire) if (w.p.spring.p > 0.5) K.glow(g, w.p.x, 1.4, w.p.z, 3.4, 0.36, '255,140,60'); });
  K.hint = () => { const c = jail.filter((q) => q.hp > 0).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0]; return c && { x: c.x - 1.9, z: c.z + 0.5, near: 0.7, act: true, face: c.x }; };
  K.play(function* () { yield () => K.G.n >= 4; yield 2.6; yield* K.exit(V.done2); });
  return K.finish();
}

export function createFoxBoss(ctx) {
  const V = T.ch2, K = createPage(ctx, { id: 'ch2c', stage: caveStage, print: F.printCave, start: [0, 6.5], bounds: { x0: -18, x1: 18, z0: -3.4, z1: 8.8 }, exit: false, title: V.boss, story: V.story3, goal: { name: V.boss, icon: 'gate', max: 3, label: V.gates }, music: [], helpAfter: 7 });
  rocks(K, false); K.scatter(F.stalag, [[-23, -7.5, 1, 5, 6.4], [-6.5, -11.5, 3, 5, 5.6], [6.5, -11.5, 4, 5, 5.8], [23, -7.5, 6, 5, 6.6], [-17, -12, 2, 4, 5], [17, -12, 5, 4, 5]]);
  const { stage, player, r, audio, fx, G } = K;
  const gates = [-12.4, 0, 12.4].map((x, i) => { const z = -5.4 - (i === 1 ? 1 : 0), p = K.put(F.gate(false), { x, z }), o = K.put(F.gate(true), { x, z: z + 0.02, manual: true }); return { x, z, p, o, open: false }; }); stage.walk.wall(-18, -4, 18, -4, { r: 0.3 });
  const fox = F.createFox(stage, { x: 0, y: 0, z: -0.8 }), fakes = [0, 1, 2, 3].map(() => F.createFox(stage, { x: 0, y: 0, z: -40 }, false)), all = [fox, ...fakes]; for (const f of fakes) f.visible = false; K.ticks.push((dt) => { for (const f of all) if (f.visible) f.animate(dt); });
  let show = false, struck = null, want = null, flood = 0;
  player.onSwing = (x, z) => {
    if (show) { const f = all.filter((q) => q.visible && Math.abs(q.x - x) < 2.6 && Math.abs(q.z - z) < 2.8).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (f) struck = f; }
    if (want && Math.abs(want.x - x) < 2.8 && z < -0.6) { want.hits = (want.hits || 0) + 1; want.p.hit = 0.8; audio.chop(); fx.burst(want.x, 1.5, want.z + 0.6, ['#74451f', '#a8703a', ...WATER], { n: 14 }); }
  };
  const rise = (f, up = true, w = 0) => stage.raise(f.root, up, w);
  function* leap(x, z) { const x0 = fox.x, z0 = fox.z; fox.face = x >= x0 ? 1 : -1; yield* tween(0.42, (u) => { fox.x = x0 + (x - x0) * u; fox.z = z0 + (z - z0) * u; fox.y = Math.sin(u * Math.PI) * 4; }, (u) => u); fox.y = 0; }
  function* pounce() { const x = K.clampX(player.x, 2), z = K.clampZ(player.z), m = K.warn({ x, z, r: 2.4, dur: 1.2 }); fox.fan = 0.6; yield 1.0 - G.n * 0.05; yield* leap(x, z); fox.fan = 1; m.done = true; audio.thud(); stage.shake(0.25); fx.burst(x, 0.4, z, DUST, { n: 20 }); if (K.near(x, z, 2.5)) player.hurt(x); yield 0.8; yield* leap((r() - 0.5) * 14, -0.6); }
  function* embers(n) { fox.fan = 1.25; audio.fire(); const l = []; for (let i = 0; i < n; i++) { l.push(K.jobs.run(lob(K, { from: [fox.x, 6, fox.z], x: K.clampX(player.x + (i ? (r() - 0.5) * 9 : 0)), z: K.clampZ(player.z + (i ? (r() - 0.5) * 5 : 0)), art: F.ember(), up: F.blaze(), cols: FIRE, sound: 'fire', high: 4 }))); yield 0.36; } fox.fan = 1; yield () => l.every((j) => j.done); }
  function* tails() { fox.fan = 0.4; audio.roar(); yield* sweep(K, { near: player.z > 2.7, arts: [F.blaze(), F.blaze(), F.blaze()], cols: FIRE, dur: 1.45, v: 17, sound: 'fire' }); fox.fan = 1; }
  /** Phân thân: trong số cáo hiện ra chỉ con có bóng chín đuôi là thật. */
  function* split(n) {
    const spots = { 3: [-10, 0, 10], 4: [-12, -4, 4, 12], 5: [-13.2, -6.6, 0, 6.6, 13.2] }[n];
    for (;;) {
      audio.puff(); rise(fox, false); fx.burst(fox.x, 2, fox.z, FUR, { n: 26 }); yield 1.0; const order = [...spots].sort(() => r() - 0.5), team = [fox, ...fakes.slice(0, n - 1)];
      team.forEach((f, i) => { f.x = order[i]; f.z = i % 2 ? 0.8 : 1.4; f.y = 0; f.face = 1; f.visible = true; f.sync(); rise(f, true, 0.1 + i * 0.06); }); K.tip(G.n ? V.split2 : V.split, 5); K.progress(); for (const f of team) f.fan = 0.72; yield 1.0; show = true; struck = null; K.hint = () => ({ x: fox.x - 1.7, z: fox.z + 1.7, near: 0.8, act: true, face: fox.x, y: 7.4 });
      const end = stage.t + 11; let next = stage.t + 2.2; while (!struck && stage.t < end) { if (stage.t > next) { next = stage.t + 2.6; K.jobs.run(lob(K, { from: [order[0], 6, 0], x: K.clampX(player.x), z: K.clampZ(player.z), art: F.ember(), up: F.blaze(), cols: FIRE, sound: 'fire', high: 4, dur: 1.3 })); } yield 0; }
      show = false; const hit = struck; for (const f of team) if (f !== fox) { fx.burst(f.x, 2, f.z, FUR, { n: 10 }); rise(f, false, 0.05); }
      if (hit === fox) { K.hint = null; K.jobs.run((function* () { yield 0.8; for (const f of fakes) f.visible = false; })()); return; }
      audio.puff(); if (hit) { K.tip(V.wrong, 3); const m = K.warn({ x: hit.x, z: hit.z, r: 3, dur: 0.95 }); yield 0.95; m.done = true; audio.fire(); fx.burst(hit.x, 0.6, hit.z, FIRE, { n: 24 }); if (K.near(hit.x, hit.z, 3)) player.hurt(hit.x); } else K.tip(V.slow, 3); yield 0.9; for (const f of fakes) f.visible = false;
    }
  }
  function* stun() {
    fox.parts.body.p.hit = 1; fox.hit(1); audio.chop(); audio.roar(); stage.shake(0.35); fx.burst(fox.x, 2.6, fox.z, FUR, { n: 30 }); fox.tuck = 1; fox.fan = 1.5; const q = gates[[1, 0, 2][G.n]]; want = q; K.tip(V.gate, 99); K.progress(); const m = fx.mark({ x: q.x, z: -1.6, r: 1.8, y: 0.02, dur: 1e9, gold: true }); K.hint = () => ({ x: q.x, z: -2.1, near: 1, act: true, y: 5.4, up: true });
    yield () => (q.hits || 0) >= 2; want = null; K.hint = null; m.done = true; stage.raise(q.p, false); stage.raise(q.o, true, 0.15); q.open = true; audio.splash(); audio.thud(); stage.shake(0.4); fx.burst(q.x, 2, q.z + 1, WATER, { n: 40, v: 11, up: 10 }); K.goal(); K.heal(); K.tip(V.open[G.n - 1], 3.4); yield 1.6; fox.tuck = 0; fox.fan = 1;
  }
  K.ticks.push((dt, t) => { flood += (([0, 0.14, 0.3, 0.45][G.n] || 0) + (G.phase === 'flood' ? 0.55 : 0) - flood) * Math.min(1, dt * 0.7); for (const q of gates) if (q.open && Math.floor(t * 60) % 9 === 0) fx.burst(q.x + (r() - 0.5) * 2, 0.4, q.z + 1, WATER, { n: 1, v: 3, up: 4, size: 0.2 }); });
  // nước dâng: những lớp nước giấy lan từ ba cửa phủ dần nền hang
  stage.layers.push({ z: -99, under: (g) => { if (flood < 0.02) return; for (const [k, c, a] of [[1.06, '#f3ead0', 0.75], [1, '#5b9fb0', 0.86], [0.8, '#2f6788', 0.5]]) { g.fillStyle = c; g.globalAlpha = a; for (const q of gates) { if (!q.open) continue; const R = flood * 34 * k; g.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * 6.283, w = R * (1 + Math.sin(an * 6 + stage.t * 1.4 + q.x) * 0.035), [sx, sy] = stage.proj(q.x + Math.cos(an) * w, 0, q.z + 1 + Math.sin(an) * w * 0.62); (i ? g.lineTo : g.moveTo).call(g, sx, sy); } g.fill(); } } } });
  function* sink() {
    G.phase = 'flood'; player.control = false; K.input.release(); K.tip(V.flood, 99); audio.roar(); for (let i = 0; i < 6; i++) { audio.splash(); stage.shake(0.35); fx.burst((r() - 0.5) * 30, 2, (r() - 0.5) * 10, [...WATER, ...DUST], { n: 20, up: 10 }); yield 0.45; }
    rise(fox, false, 0.2); fx.burst(fox.x, 1, fox.z, WATER, { n: 40, up: 12 }); for (const p of stage.pieces) if (!p.float && !Object.values(player.A.parts).some((q) => q.p === p) && !gates.some((q) => q.p === p)) stage.raise(p, false, 0.2 + r() * 1.4);
    yield 1.8; const w = [[-13, 2, 6], [-4, -2, 7], [6, 3.4, 6], [13, -1, 6], [0, 10.6, 8], [-9, 7.6, 5]].map(([x, z, k], i) => K.put(wave(k, 1.4, i + 3), { x, z, manual: true, bob: 0.08 })); w.forEach((p, i) => stage.raise(p, true, i * 0.12)); K.tip(V.lake, 99); audio.good(); yield 4.6; yield* K.turn();
  }
  K.play(function* () {
    rise(fox, true); yield 0.6; audio.roar(); stage.shake(0.3); fx.burst(0, 2, 0, [...FUR, ...FIRE], { n: 34, up: 11 }); audio.play(FOX, FOX_BEAT); yield 1.2;
    while (G.n < 3) { K.tip(V.tips[G.n], 4); yield* pounce(); if (G.n > 0) yield* pounce(); yield* embers(3 + G.n); yield 0.6; if (G.n > 0) yield* tails(); yield 0.4; yield* split(G.n < 2 ? 3 : 4); yield* stun(); } yield* sink();
  });
  return K.finish();
}
