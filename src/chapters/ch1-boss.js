// Chương 1, trang trùm: Ngư tinh. Né đuôi và sóng, ném ba khối sắt nung vào họng, rồi chém làm ba khúc.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { createStage } from '../engine/stage.js';
import { createFx } from '../engine/fx.js';
import { createPlayer } from '../game/player.js';
import { createRunner, tween } from '../game/script.js';
import { createNguTinh } from '../art/ngutinh.js';
import * as S from '../art/sea.js';
import { ironHot } from '../art/hero.js';
import { SEA_BATTLE, SEA_BEAT } from '../engine/audio.js';
import { T } from '../text/vi.js';

const SPRAY = ['#f3ead0', '#8fc6c4', '#2f6788', '#5b9fb0'], SPARK = ['#ffd66b', '#ff8a2a', '#e2421d', '#fbf0d6'], FISH = ['#4a7aa0', '#2c4c78', '#de5a3c', '#ead9b4'];

export function createChapter1Boss({ cv, input, audio, hud, onWin, onLose, skipIntro = false, idle = false }) {
  const stage = createStage(cv, { id: 'ch1-boss', ground: S.SEA.ground, shadow: S.SEA.shadow, across: 45 });
  const fx = createFx(stage), jobs = createRunner(), r = P2.rng(404);
  S.printSea(stage);
  const boat = S.buildBoat(stage), H = boat.h, mid = (boat.z0 + boat.z1) / 2;

  // ---- cảnh: núi đá vôi phía xa, sóng thành cụm, san hô và chim; phía trước sàn để thấp cho khỏi che người
  const put = (a, o) => stage.piece(...a, o);
  for (const [i, [x, z, w, h]] of [[-22, -13.5, 6.6, 5.6], [-14, -17.5, 5.6, 4.4], [-4.5, -19.5, 6, 3.9], [6, -19, 5.4, 4], [15, -17, 6, 4.6], [23, -13.5, 6.8, 5.7], [30, -17, 7, 6]].entries()) put(S.karst(11 + i * 5, w, h), { x, z });
  put(S.wreck(false), { x: -17.5, z: 13.2 }); put(S.wreck(true), { x: 18, z: -6.8 }); for (const [x, z] of [[-9, 11.6], [-7, 12.4], [11.2, 11.4], [-17, -7.4], [2.5, 13.6]]) put(S.flyfish(), { x, z, bob: 0.12 });
  for (const [i, [x, z, w, h]] of [[-19, -10.5, 6, 1.5], [-8, -15.5, 7, 1.4], [4, -15.8, 6, 1.4], [18.5, -10.5, 6, 1.5], [-20, -2.5, 4.5, 1.5], [20.5, -3.2, 5, 1.5], [-13, -4.2, 4.5, 1.3], [13.5, -4.6, 4.5, 1.3], [-17, 12.4, 6, 1.5], [-5.5, 12.8, 7, 1.35], [8, 12.6, 7, 1.4], [19, 12.2, 6, 1.5], [-23, 5, 4, 1.5], [24, 5.5, 4, 1.5]].entries()) { put(S.wave(w, h, i + 2), { x, z, bob: 0.07 }); if (i % 2 === 0) put(S.wave(w * 0.6, h * 0.8, i + 40), { x: x + w * 0.35, z: z + 0.8, bob: 0.07 }); }
  for (const [i, [x, z]] of [[-22.5, 9.6], [22.8, 9.8], [-24, -6], [24.5, -7.5], [0.8, 15.4]].entries()) put(S.coral(i + 3, i % 2 ? '#e0925a' : S.SEA.coral), { x, z });
  put(S.wave(12, 3, 91), { x: -13, z: 17.6 }); put(S.wave(12, 2.8, 92), { x: 14, z: 17.4 });
  const gulls = [0, 1, 2].map((i) => { const p = put(S.gull(), { x: -10 + i * 9, z: -11 - i, y: 6 + i, float: true, base: false }); p.gx = i * 17; return p; });
  put(S.drum(), { x: -11.3, z: 1.5, y: H }); const fire = put(S.brazier(), { x: 10.9, z: 1.7, y: H }); put(S.basket(), { x: 12.2, z: 3.1, y: H }); stage.walk.solid(-11.3, 1.5, 1.0); stage.walk.solid(10.9, 1.7, 1.1);
  const flames = [['#e2521f', '#ffb03a', 1.5], ['#f0852a', '#ffe08a', 1.1]].map(([a, b, h], i) => put(S.flame(a, b, h), { x: 10.9 + (i ? 0.35 : -0.2), z: 1.72 + i * 0.01, y: H + 1.55, float: true, sharp: true, base: false }));
  const lump = put(ironHot(), { x: 10.9, z: 1.74, y: H + 1.75, float: true, sharp: true, manual: true, base: false });

  const fish = createNguTinh(stage, { x: 0, y: 0, z: -4.2 });
  const foam = [[-2.6, 5], [2.4, 5.2]].map(([dx, w], i) => { const p = put(S.wave(w, 1.25, 60 + i), { x: dx, z: -3.6 - i * 0.05, sharp: true, manual: true }); p.dx = dx; return p; });
  const player = createPlayer({ stage, input, fx, audio, at: { x: idle ? 3.5 : -5, y: H, z: mid + 0.6 }, onHurt: (hp) => hud.hearts(hp, 5), onDown: () => lose() });

  // ---- lò nung ------------------------------------------------------------------------------------------------------
  const G = { stage, player, fish, hits: 0, phase: 'intro', heat: 0, ironReady: false, over: false, cuts: 0, tailCut: 0, tailLive: null };
  const HEAT = 5.5, HOLD = 15; let said = {};
  const tip = (k, force) => { if (said[k] && !force) return; said[k] = true; hud.say(T.tips[k], 3.6); };
  const nearFire = () => Math.hypot(player.x - 10.9, (player.z - 2.4) * 1.1) < 3.1;
  player.onUse = () => { if (!G.ironReady || !nearFire() || G.phase !== 'fight') return false; G.ironReady = false; G.heat = 0; stage.raise(lump, false); player.carry = 'hot'; player.heat = HOLD; audio.sizzle(); fx.burst(10.9, 3.2, 1.8, SPARK, { n: 16, v: 4, up: 9 }); tip('carry'); return true; };
  player.onCold = () => { hud.say(T.tips.cold, 3); audio.sizzle(); };
  player.onThrow = () => {
    const hot = player.carry === 'hot'; player.carry = null; audio.throw(); player.A.swing();
    const p = stage.piece(...ironHot(), { x: player.x, z: player.z, y: 4.2, float: true, sharp: true, open: 1, manual: true, base: false }); if (!hot) p.dim = 0.55;
    p.pivot = [0, 0.5]; const x0 = p.x, z0 = p.z, y0 = p.y, aim = fish.openTo > 0.5 && G.phase === 'fight';
    jobs.run((function* () {
      for (let t = 0; t < 0.62; t += 1 / 60) { const u = t / 0.62; p.x = x0 + (fish.x - x0) * u; p.z = z0 + (fish.z + 0.4 - z0) * u; p.y = y0 + (2.6 - y0) * u + Math.sin(u * Math.PI) * 3.2; p.rot = -u * 9; if (hot && Math.floor(t * 60) % 3 === 0) fx.burst(p.x, p.y + 0.4, p.z, SPARK, { n: 1, v: 1.5, up: 2, size: 0.2, life: 0.4 }); yield 0; }
      if (hot && (aim || fish.openTo > 0.5) && G.phase === 'fight') { stage.remove(p); swallow(); return; }
      if (G.phase === 'fight') { audio.clank(); fish.hit(0.4); hud.say(hot ? T.tips.shut : T.tips.cold, 2.6); }
      const s = r() < 0.5 ? -1 : 1; let vy = 7; for (let t = 0; t < 1.1 && p.y > -0.4; t += 1 / 60) { vy -= 24 / 60; p.y += vy / 60; p.x += s * 5 / 60; p.rot += 0.2; yield 0; }
      audio.splash(); fx.burst(p.x, 0.3, p.z, SPRAY, { n: 10 }); stage.remove(p);
    })());
  };
  player.onSwing = (x, z) => {
    if (G.tailLive && Math.abs(x - G.tailLive.x) < 2.9) { G.tailCut++; G.tailLive.hit = 0.9; audio.chop(); stage.shake(0.1); fx.burst(G.tailLive.x, H + 0.6, z, FISH, { n: 10 }); }
    if (G.phase === 'finale' && Math.abs(x - fish.x) < 5 && z < boat.z0 + 4.2) { G.cuts++; fish.hit(0.95); audio.chop(); stage.shake(0.16); fx.burst(fish.x + (x - fish.x) * 0.5, 2.6, boat.z0 + 0.3, FISH, { n: 16 }); }
  };

  // ---- đòn đánh -------------------------------------------------------------------------------------------------------
  const warn = (o) => fx.mark({ y: H + 0.02, ...o });
  const pace = () => 1 - 0.1 * G.hits, clampX = (x) => Math.max(-boat.half + 2.4, Math.min(boat.half - 2.4, x));
  function* slam(x, i = 0) {
    const t = fish.tails[i], m = warn({ x: clampX(x), z: mid, w: 4.2, d: boat.z1 - boat.z0 - 0.2, dur: 1.15 * pace() });
    t.x = m.x; t.spring.reset(0); t.visible = true; t.over = false; t.rot = 0;
    audio.splash(); fx.burst(t.x, 0.5, -0.4, SPRAY, { n: 16, up: 10 });
    yield* tween(0.4, (u) => { t.spring.p = u; }); yield* tween(Math.max(0.55, 1.15 * pace() - 0.4), (u) => { t.rot = Math.sin(u * 22) * 0.035 * u; t.spring.p = 1 + 0.06 * u; }, (u) => u);
    t.over = true; t.rot = 0; yield* tween(0.17, (u) => { t.spring.p = 1.06 * (1 - u) + 0.02 * u; }, (u) => u * u); m.done = true;
    audio.thud(); stage.shake(0.38); fx.burst(t.x, H + 0.2, mid + 1, [...SPRAY, S.SEA.woodL], { n: 24, v: 9, up: 8 });
    if (Math.abs(player.x - t.x) < 2.35) player.hurt(t.x);
    if (i === 0) { G.tailLive = t; G.tailCut = 0; tip('tail'); const end = stage.t + 1.7; yield () => stage.t > end || G.tailCut >= 2 || G.over; G.tailLive = null; } else yield 0.5;
    yield* tween(0.3, (u) => { t.spring.p = 0.02 + u * 0.98; }); t.over = false; yield* tween(0.35, (u) => { t.y = H - u * 7; t.spring.p = 1 - u * 0.4; }); t.visible = false; t.y = H; audio.splash(); fx.burst(t.x, 0.4, 0, SPRAY, { n: 10 });
  }
  function* sweep(near) {
    tip('wave'); const d = (boat.z1 - boat.z0) / 2, z = near ? boat.z1 - d / 2 : boat.z0 + d / 2, dir = r() < 0.5 ? 1 : -1, m = warn({ x: 0, z, w: boat.half * 2 - 0.4, d: d - 0.15, dur: 1.35 * pace() });
    const w = [0, 0.7].map((o, i) => { const p = stage.piece(...S.crest(), { x: -dir * (boat.half + 5) - dir * o * 2, z: z + (i ? 0.75 : -0.35), y: H - 0.1, sharp: true, open: 0, manual: true, twoSided: true }); p.flip = dir * (i ? 0.72 : 0.9); return p; });
    for (const p of w) stage.raise(p, true, 0.35); yield 1.35 * pace(); audio.splash(); let hit = false; const v = 21 + G.hits * 1.5;
    for (let x = w[0].x; Math.abs(x) <= boat.half + 6; x += dir * v / 60) { w[0].x = x; w[1].x = x - dir * 1.4; if (Math.abs(x) < boat.half && r() < 0.35) fx.burst(x, H + 0.4, z, SPRAY, { n: 2, v: 4, up: 6 }); if (!hit && Math.abs(player.x - x) < 1.7 && Math.abs(player.z - z) < d / 2 + 0.1) hit = player.hurt(x - dir); yield 0; }
    m.done = true; for (const p of w) { stage.raise(p, false); } yield 0.7; for (const p of w) stage.remove(p);
  }
  function* spit(n) {
    fish.openTo = 0.45; audio.roar(); const list = [];
    for (let i = 0; i < n; i++) { const x = clampX(player.x + (i ? (r() - 0.5) * 7 : 0)), z = Math.max(boat.z0 + 1, Math.min(boat.z1 - 1, player.z + (i ? (r() - 0.5) * 3 : 0))); list.push(jobs.run(drop(x, z))); yield 0.42 * pace(); }
    fish.openTo = 0; yield () => list.every((j) => j.done);
  }
  function* drop(x, z) {
    const m = warn({ x, z, r: 1.75, dur: 1.1 }), b = stage.piece(...S.blob(), { x: fish.x, z: fish.z, y: 3, float: true, sharp: true, open: 1, manual: true, base: false }), x0 = b.x, z0 = b.z;
    yield* tween(1.1, (u) => { b.x = x0 + (x - x0) * u; b.z = z0 + (z - z0) * u; b.y = 3 + (H - 3) * u + Math.sin(u * Math.PI) * 6; }, (u) => u); stage.remove(b); m.done = true;
    audio.splash(); fx.burst(x, H + 0.3, z, SPRAY, { n: 14 }); const s = stage.piece(...S.spout(), { x, z, y: H, sharp: true, open: 0, manual: true }); stage.raise(s, true);
    if (Math.hypot(player.x - x, player.z - z) < 1.95) player.hurt(x); yield 0.5; stage.raise(s, false); yield 0.6; stage.remove(s);
  }
  /** Há miệng hút nước: lúc duy nhất ném trúng. */
  function* gape() {
    const h = G.hits; audio.roar(); stage.shake(0.12); fish.openTo = 1; tip(player.carry === 'hot' ? 'open' : 'needIron', true);
    const end = stage.t + (player.carry === 'hot' || G.ironReady ? 6 : 8); player.pull = [0, -1.6];
    while (stage.t < end && G.hits === h) { fx.burst(fish.x + (r() - 0.5) * 9, 1.5 + r() * 3, -0.6 + r(), SPRAY, { n: 1, v: 1, up: 2, life: 0.5 }); yield 0.09; }
    player.pull = [0, 0]; fish.openTo = 0; if (G.hits === h) yield 0.5;
  }
  function swallow() {
    G.hits++; hud.irons(G.hits); fish.openTo = 0; fish.hit(1); stage.shake(0.5); audio.sizzle(); audio.roar(); audio.thud(); fx.burst(fish.x, 3.2, fish.z + 0.5, [...SPARK, ...FISH], { n: 44, v: 12, up: 11, life: 1.3 }); hud.say(T.hits[G.hits - 1], 3.4);
    for (const c of fish.coils) c.hit = 0.6; if (G.hits >= 3) { G.phase = 'stunned'; }
  }
  const moveFish = function* (x, dur = 0.8) { const x0 = fish.x; yield* tween(dur, (u) => { fish.x = x0 + (x - x0) * u; }); };

  function* fight() {
    let n = 0; const base = [() => slam(player.x), () => sweep(player.z > mid), () => spit(3)];
    while (G.phase === 'fight') {
      yield* moveFish((r() - 0.5) * 12); if (G.phase !== 'fight') break;
      const k = n % 4;
      if (k === 0) { yield* slam(player.x); if (G.hits >= 1 && G.phase === 'fight') yield* slam(player.x); }
      else if (k === 1) yield* sweep(player.z > mid);
      else if (k === 2) { if (G.hits >= 2) { const a = jobs.run(slam(clampX(player.x - 3), 0)), b = jobs.run((function* () { yield 0.3; yield* slam(clampX(player.x + 4), 1); })()); yield () => a.done && b.done; } else yield* base[2](); }
      else { yield* moveFish((r() - 0.5) * 7, 0.5); yield* gape(); }
      n++; yield 0.55 * pace(); if (n === 1) tip('iron');
    }
    if (G.phase === 'stunned') yield* finale();
  }
  function* finale() {
    fx.clear(); player.pull = [0, 0]; if (player.carry) player.carry = null; yield 1.2; audio.thud();
    const x0 = fish.x, z0 = fish.z, x1 = Math.max(-6, Math.min(6, fish.x)); for (const p of foam) stage.raise(p, false);
    yield* tween(0.8, (u) => { fish.x = x0 + (x1 - x0) * u; fish.z = z0 + (-0.6 - z0) * u; fish.calm = 1 - u; fish.y = Math.sin(u * Math.PI) * 1.2; });
    stage.shake(0.4); audio.thud(); fx.burst(fish.x, 0.8, 0, SPRAY, { n: 26, v: 10 }); G.phase = 'finale'; hud.say(T.finale, 99);
    const where = [[-14.5, -8.5, 'dau', null], [12.8, -8.2, 'than', fish.coils[1]], [-2.2, -13.2, 'duoi', fish.coils[2]]];
    for (let i = 0; i < 3; i++) {
      yield () => G.cuts > i; hud.say(T.cuts[i], 99); const [x, z, k, coil] = where[i]; const c = i === 0 ? fish.coils[0] : coil; stage.raise(c, false); audio.splash();
      const p = stage.piece(...S.islands[k](), { x, z, sharp: true, manual: true }); stage.raise(p, true, 0.55); yield 0.5; jobs.run((function* () { yield 0.9; c.visible = false; })()); audio.drum(1); fx.burst(x, 1, z, ['#f3ead0', S.SEA.moss, S.SEA.sand], { n: 18, up: 9 });
      if (i < 2) yield 0.9;
    }
    G.phase = 'done'; player.control = false; input.release(); G.over = true; audio.roar(); stage.raise(fish.root, false, 0.2); yield 3.2; audio.stop(); audio.good(); hud.say('', 0); yield 0.4; onWin();
  }
  function lose() { G.over = true; G.phase = 'lost'; input.release(); jobs.clear(); fx.clear(); player.pull = [0, 0]; audio.stop(); hud.say('', 0); jobs.run((function* () { stage.raise(player.A.root, false); yield 1.1; stage.setOpen(false); fish.openTo = 0; for (const p of [fish.root, ...fish.coils, ...foam, lump]) stage.raise(p, false); for (const t of fish.tails) t.visible = false; yield 1.5; onLose(); })()); }

  function* still() { yield stage.setOpen(true); for (const [i, c] of fish.coils.entries()) stage.raise(c, true, i * 0.25); stage.raise(fish.root, true, 0.5); for (const p of foam) stage.raise(p, true, 0.7); fish.x = 6; for (;;) { yield* moveFish(3 + r() * 6, 3.5); yield 1; } }
  function* intro() {
    yield stage.setOpen(true) - 0.5; hud.setup({ name: T.boss, icon: 'lump', max: 3, label: T.irons }); hud.show(true); hud.calm(false); hud.hearts(5, 5); hud.irons(0);
    if (!skipIntro) for (const s of T.intro.entries()) { if (s[0] === 0) { for (const [i, c] of fish.coils.entries()) stage.raise(c, true, 0.6 + i * 0.35); } yield hud.story(s[1]); }
    else for (const [i, c] of fish.coils.entries()) stage.raise(c, true, i * 0.2);
    stage.raise(fish.root, true, 0.2); for (const p of foam) stage.raise(p, true, 0.4); yield 0.35; audio.roar(); stage.shake(0.35); fx.burst(0, 2, -3.4, SPRAY, { n: 40, v: 11, up: 12, life: 1.3 });
    yield 1.1; hud.bossName(true); G.phase = 'fight'; player.control = true; input.clear(); audio.play(SEA_BATTLE, SEA_BEAT); tip('move'); yield 1.6; yield* fight();
  }

  stage.onFlap = (o) => audio.flap(o);
  stage.onUpdate((dt, t) => {
    jobs.update(dt); player.update(dt); fish.animate(dt); fx.update(dt);
    if (G.phase === 'fight' && !G.ironReady && !player.carry) { G.heat += dt; if (G.heat > (G.hits ? HEAT : 3)) { G.ironReady = true; stage.raise(lump, true); audio.sizzle(); if (said.move && G.hits === 0) tip('iron'); } }
    for (const [i, f] of flames.entries()) { f.flip = 0.85 + Math.sin(t * 9 + i * 2) * 0.16; f.scale = 0.92 + Math.sin(t * 12 + i * 3) * 0.1; f.rot = Math.sin(t * 7 + i) * 0.08; }
    if (Math.floor(t * 60) % 14 === 0 && fire.spring.p > 0.9) fx.burst(10.9, 3.2, 1.7, SPARK, { n: 1, v: 1, up: 6, size: 0.16, life: 0.8 });
    for (const p of foam) p.x = fish.x + p.dx + Math.sin(t * 1.3 + p.dx) * 0.15;
    for (const p of gulls) { const w = 62, a = ((t * 2.6 + p.gx) % w) - w / 2; p.x = a; p.rot = Math.sin(t * 5 + p.gx) * 0.12; }
    hud.near(G.ironReady && nearFire() && !player.carry && G.phase === 'fight');
  });
  stage.layers.push({ z: boat.z0 + 0.01, draw: (g) => fx.drawMarks(g) });
  // quầng ấm quanh lò và khối sắt đang bê
  const glow = (g, x, y, z, q, a) => { const [sx, sy, k] = stage.proj(x, y, z), R = q * stage.S * k, gr = g.createRadialGradient(sx, sy, 0, sx, sy, R); gr.addColorStop(0, `rgba(255,170,70,${a})`); gr.addColorStop(1, 'rgba(255,140,50,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(sx - R, sy - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; };
  stage.overlays.push((g) => { const o = Math.min(1, Math.max(0, fire.spring.p)); glow(g, 10.9, 3, 1.7, 3.4, (0.3 + 0.05 * Math.sin(stage.t * 11)) * o); if (player.carry === 'hot') glow(g, player.x, 5, player.z, 2.6, 0.42 * Math.min(1, player.heat / 5)); });
  stage.overlays.push((g) => fx.draw(g));
  jobs.run(idle ? still() : intro());
  return { stage, fx, G, player, fish, update: stage.update, render: stage.render, resize: stage.resize, dispose() { jobs.clear(); fx.clear(); audio.stop(); stage.dispose(); } };
}
