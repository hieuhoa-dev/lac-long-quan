// Chương 1, hai trang đi cảnh: làng chài sau sóng dữ (nhặt quặng, than) và bãi rèn (đóng thuyền, rèn sắt).
import { createPage, tween } from '../game/page.js';
import { lob, sweep, beat, useRings } from '../game/attacks.js';
import * as A from '../art/land.js';
import * as S from '../art/sea.js';
import { createNguTinh } from '../art/ngutinh.js';
import { ironHot, logArt } from '../art/hero.js';
import { VILLAGE } from '../engine/audio.js';
import { T } from '../text/vi.js';
const SPRAY = ['#f3ead0', '#8fc6c4', '#2f6788', '#5b9fb0'], SAND = ['#f0d9a4', '#d3a765', '#f8ecd0'], SPARK = ['#ffd66b', '#ff8a2a', '#e2421d', '#fbf0d6'];
const beach = { ground: '#e0be80', shadow: '#5a3418' };

function coast(K) {
  for (const [i, [x, z, w, h]] of [[-21, -16.5, 6, 4.6], [-9, -19.5, 5.6, 3.6], [9, -19.5, 6, 3.8], [21, -16.5, 6.4, 4.8]].entries()) K.put(S.karst(31 + i * 5, w, h), { x, z });
  for (const [i, [x, z, w, h]] of [[-15, -12, 6, 1.4], [-4, -14.5, 6, 1.3], [7, -11, 5.4, 1.2], [17, -11.5, 6, 1.4]].entries()) K.put(S.wave(w, h, i + 2), { x, z, bob: 0.07 });
  K.scatter(A.tuft, [[-22, 11, 1, '#8a9a4c', 7, 1.7], [-14, 13.4, 2, '#9aa552', 8, 1.8], [-4, 14.2, 3, '#8a9a4c', 7, 1.6], [6, 13.8, 4, '#9aa552', 8, 1.9], [15, 13, 5, '#8a9a4c', 7, 1.7], [22.5, 10.5, 6, '#9aa552', 8, 1.8], [-20.5, 3, 7, '#8a9a4c', 7, 1.2]], { sway: 1 });
  K.put(A.netRack(), { x: 17.5, z: 11.6 }); K.scatter(A.crab, [[-18.5, 14.6], [1.6, 11.6]]); K.put(A.logPile(), { x: -17, z: 11.4 });
  K.scatter(A.boulder, [[-24, 7.5, 1, 3.4, 2], [24, 6.5, 2, 3.2, 2.2], [10.5, 15.4, 3, 4, 2]]);
}

export function createBeach1(ctx) {
  const K = createPage(ctx, { id: 'ch1a', stage: beach, print: A.printBeach, start: [-15, 2], bounds: { x0: -19, x1: 19, z0: -4.2, z1: 9 }, carries: [], exit: 1, kicker: T.ch1.kicker, title: T.ch1.title, story: T.ch1.story1, tip: T.ch1.tip1, goal: { name: T.ch1.goal1, icon: 'coal', max: 6 }, music: [VILLAGE] });
  coast(K); const { stage, player, r } = K;
  K.scatter(A.house, [[-13.5, -4.9, 6.4, 5.2, true], [-3, -5.2, 6, 4.8, false, '#c9973f'], [8.5, -5, 6.6, 5.2, true, '#d8a94e', '#a8703a']]); K.scatter(A.palm, [[-20.3, -4.4, 6.2, 0.8], [3.2, -6, 5.6, -0.7], [14.8, -5.2, 6.4, 0.9]], { sway: 1 });
  K.put(A.netRack(), { x: 0.4, z: 0.3 }); stage.walk.wall(-1.7, 0.3, 2.5, 0.3, { r: 0.4 }); K.put(S.wreck(true), { x: 18, z: -3.6 }); K.put(S.wreck(false), { x: -10, z: 10.6 }); K.put(S.basket(), { x: -8.4, z: -3.4 });
  for (const [x, z] of [[-13.5, -4.6], [-3, -4.8], [8.5, -4.6]]) stage.walk.wall(x - 2.6, z, x + 2.6, z, { r: 0.5 });
  const V = T.ch1.folk; K.folk(A.person('#a5603a', 'non'), { x: -11, z: -0.6, line: V[0] }); K.folk(A.person('#3f7a78', 'long', 0.95, false, '#e6b64a'), { x: -2.5, z: 6.8, line: V[1] }).go([[-4, 6.6], [-1, 7]], true, 0.8); K.folk(A.person('#c8902f', 'cut', 0.68), { x: 6.2, z: -2.6, line: V[2] }).go([[5, -2.4], [8, -2.2]], true, 1.8); K.folk(A.person('#6d5a78', 'bui', 0.98, true), { x: 14.8, z: -1.4, line: V[3] });
  // Ngư tinh lấp ló ngoài khơi, phun nước vào bờ
  const fish = createNguTinh(stage, { x: 5, y: 0, z: -11.5 }); for (const c of fish.coils) c.visible = false; K.ticks.push((dt) => fish.animate(dt));
  const items = [[-8, 5.8, 0], [-5.6, -2, 1], [3.6, 6.6, 1], [5.2, 2.2, 0], [11.6, 5.8, 1], [12.4, -2.6, 0]].map(([x, z, c]) => { const p = K.put(A.ore(!!c), { x, z, sharp: true }); return { p, x, z }; });
  // cua chắn đường: đi ngang, chém một nhát là lật
  const crabs = [[-7, 3.2, 3], [4.5, 4.6, 3], [11.5, 1.2, 3.5]].map(([x, z, w], i) => ({ p: K.put(A.crab(), { x, z, sharp: true }), x0: x, w, ph: i * 2, up: true }));
  player.onSwing = (x, z) => { for (const c of crabs) if (c.up && Math.hypot(c.p.x - x, c.p.z - z) < 1.9) { c.up = false; c.p.hit = 0.9; K.audio.chop(); K.fx.burst(c.p.x, 0.8, c.p.z, ['#d8502f', '#f0b06a', ...SAND], { n: 12 }); stage.raise(c.p, false, 0.06); K.once(T.ch1.crab, 2.6); } };
  K.ticks.push((dt, t) => {
    for (const c of crabs) if (c.up) { c.p.x = c.x0 + Math.sin(t * 1.1 + c.ph) * c.w; c.p.rot = Math.sin(t * 13) * 0.05; if (K.G.phase === 'fight' && K.near(c.p.x, c.p.z, 1.05)) player.hurt(c.p.x); }
    for (const q of items) { if (q.got) continue; q.p.y = 0.12 + Math.abs(Math.sin(t * 2.4 + q.x)) * 0.25; if (K.G.phase === 'fight' && K.near(q.x, q.z, 1.25)) { q.got = true; stage.raise(q.p, false); K.audio.chime(); K.fx.burst(q.x, 1, q.z, ['#ffd66b', '#f3e4c0'], { n: 8, v: 3 }); K.goal(); K.tip(T.ch1.got(K.G.n), 2.2); } }
  });
  K.hint = () => items.filter((q) => !q.got).map((q) => ({ x: q.x, z: q.z, near: 0.6, y: 2.6 })).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z))[0];
  K.play(function* () {
    stage.raise(fish.root, true, 0.4); yield 3; let first = true;
    K.jobs.run((function* () { while (K.G.n < 6 && !K.G.over) { fish.openTo = 0.6; K.audio.roar(); if (first) { K.tip(T.ch1.spit, 4); first = false; } yield 0.4; for (let i = 0; i < 2; i++) { K.jobs.run(lob(K, { from: [fish.x, 3, fish.z], x: K.clampX(player.x + (i ? (r() - 0.5) * 8 : 0)), z: K.clampZ(player.z + (i ? (r() - 0.5) * 4 : 0)), art: S.blob(), up: S.spout(), cols: SPRAY })); yield 0.5; } fish.openTo = 0; const x0 = fish.x, x1 = (r() - 0.5) * 18; yield* tween(2.4, (u) => { fish.x = x0 + (x1 - x0) * u; }); yield 1.6; } })());
    yield () => K.G.n >= 6; stage.raise(fish.root, false); yield* K.exit(T.ch1.done1);
  });
  return K.finish();
}

export function createBeach2(ctx) {
  const K = createPage(ctx, { id: 'ch1b', stage: beach, print: A.printBeach, start: [-15.5, 3], bounds: { x0: -19, x1: 19, z0: -4.2, z1: 9 }, carries: ['log'], exit: 4.6, story: T.ch1.story2, tip: T.ch1.tip2, title: T.ch1.title2, goal: { name: T.ch1.goal2, icon: 'log', max: 3 }, music: [VILLAGE] });
  coast(K); useRings(K); const { stage, player, r, audio, fx } = K;
  K.scatter(A.palm, [[-20, -4.6, 6, 0.8], [-3.6, -6, 5.4, 0.7], [18.2, -5, 6, -0.6]], { sway: 1 }); K.put(A.house(6, 4.8, false, '#c9973f'), { x: -9, z: -5.2 }); stage.walk.wall(-11.5, -4.8, -6.4, -4.8, { r: 0.5 }); K.put(S.gull(), { x: 1, z: -9, y: 6, float: true, base: false });
  // bãi gỗ bên trái, thuyền đang đóng ở giữa phía sau, lò rèn bên phải phía trước
  const pile = { x: -14, z: -1.6 }; K.put(A.logPile(), pile); K.solid(pile.x, pile.z, 1.3);
  const boat = { x: 5, z: -1.8 }, parts = [1, 2, 3].map((n, i) => K.put(A.boatPart(n), { x: boat.x, z: boat.z - (2 - i) * 0.12, sharp: true, manual: true })); stage.walk.wall(boat.x - 4.6, boat.z, boat.x + 4.6, boat.z, { r: 0.7 });
  const fo = { x: -5.4, z: 1.6 }; K.put(A.forge(), fo); K.solid(fo.x, fo.z, 1.5); const an = { x: -2.2, z: 3.2 }; K.put(A.anvil(), { ...an, sharp: true }); K.solid(an.x, an.z, 0.9); K.put(S.basket(), { x: -7.7, z: 2.4 });
  const iron = K.put(ironHot(), { x: an.x, z: an.z + 0.02, y: 1.55, float: true, sharp: true, manual: true, base: false });
  K.folk(A.person('#a5603a', 'non'), { x: 11.6, z: -0.4, line: T.ch1.folk2[0] }); K.folk(A.person('#6d5a78', 'bui', 0.98, true), { x: -8.8, z: 5.8, line: T.ch1.folk2[1] }); K.folk(A.person('#3f7a78', 'cut'), { x: -12.2, z: 1.2, line: T.ch1.folk2[2] });
  let stageN = 'log'; const nearPile = () => K.near(pile.x, pile.z, 3.1), nearBoat = () => Math.abs(player.x - boat.x) < 5 && Math.abs(player.z - boat.z) < 3;
  const grab = () => { if (stageN !== 'log' || player.carry || !nearPile()) return false; player.carry = 'log'; audio.clank(); K.progress(); K.once(T.ch1.carry); return true; }; player.onUse = grab; K.canUse = () => (stageN === 'log' && !player.carry && nearPile());
  player.onThrow = () => { player.carry = null; if (nearBoat()) { const n = K.G.n; stage.raise(parts[n], true); audio.thud(); stage.shake(0.14); fx.burst(boat.x, 1, boat.z + 0.6, ['#d29a58', '#a8703a', '#f3e4c0'], { n: 20 }); K.goal(); K.tip(T.ch1.boat[n], 3); } else { audio.clank(); const p = K.put(logArt(), { x: player.x + player.A.face * 1.2, z: player.z + 0.2, sharp: true, open: 1, manual: true }); K.jobs.run((function* () { yield 0.8; stage.raise(p, false); yield 0.6; stage.remove(p); })()); K.tip(T.ch1.dropLog, 2.4); } };
  K.hint = () => (stageN === 'log' ? (player.carry ? { x: boat.x - 2, z: boat.z + 1.9, near: 1, act: true } : { x: pile.x + 1.9, z: pile.z + 1, near: 0.9, act: true }) : { x: an.x + 1.7, z: an.z + 0.6, near: 0.9 });
  K.ticks.push((dt, t) => { if (Math.floor(t * 60) % 16 === 0) fx.burst(fo.x, 1.2, fo.z + 0.3, SPARK, { n: 1, v: 1.5, up: 5, size: 0.15, life: 0.7 }); });
  stage.overlays.push((g) => { K.glow(g, fo.x, 1.2, fo.z, 3, 0.26 + 0.05 * Math.sin(stage.t * 11)); if (iron.spring.p > 0.4) K.glow(g, an.x, 2, an.z, 1.8, 0.4); });
  K.play(function* () {
    K.jobs.run((function* () { yield 6; let n = 0; while (stageN === 'log') { K.once(T.tips.wave); yield* sweep(K, { near: n++ % 2 === 0 ? player.z > 2.4 : player.z <= 2.4, arts: [S.crest(), S.crest()], cols: SPRAY, dur: 1.6, v: 15 }); yield 4.5; } })());
    yield () => K.G.n >= 3; stageN = 'forge'; yield 2.2; K.hud.setup({ name: T.ch1.goal3, icon: 'hammer', max: 5 }); K.goal(0); K.tip(T.ch1.hammer, 99); stage.raise(iron, true); audio.sizzle();
    yield () => K.near(an.x, an.z, 2.8); let miss = 0;
    while (K.G.n < 5) { const good = yield* beat(K, { x: an.x, y: 1.9, z: an.z, reach: 3, lead: 1.15, win: miss > 2 ? 0.36 : 0.27 }); if (good) { audio.clank(); audio.drum(0.6); stage.shake(0.1); iron.hit = 1; fx.burst(an.x, 2, an.z + 0.1, SPARK, { n: 22, v: 8, up: 8 }); K.goal(); K.tip(T.ch1.beat[Math.min(K.G.n - 1, 4)], 2); } else { miss++; audio.puff(); if (K.near(an.x, an.z, 3)) K.tip(T.ch1.miss, 2.4); } yield 0.45; }
    stage.raise(iron, false); player.onUse = () => false; yield 1; yield* K.exit(T.ch1.done2);
  });
  return K.finish();
}
