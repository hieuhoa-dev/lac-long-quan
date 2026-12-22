// Trang bản đồ mở đầu và trang kết: ba vùng đất trên cùng một tờ giấy.
import { createPage } from '../game/page.js';
import * as A from '../art/land.js';
import * as S from '../art/sea.js';
import * as F from '../art/hotinh.js';
import * as W from '../art/moctinh.js';
import { coil } from '../art/ngutinh.js';
import { VILLAGE } from '../engine/audio.js';
import { T } from '../text/vi.js';
const GOLD = ['#ecc65a', '#fff0b8', '#dba63f'];
const print = (stage, lake) => stage.printGround(({ x, X, Z, GQ, GX0, GX1, GZ0, GZ1, rnd, washes, torn }) => {
  washes(['#e0c48a', '#d6b577', '#ecd6a4', '#cda866']); const edge = (o, f, a) => { const p = []; for (let z = GZ0; z <= GZ1; z += 0.7) p.push([o + Math.sin(z * f) * a + Math.sin(z * 0.9) * 0.4, z]); return p; };
  torn([...edge(-7, 0.28, 1.6).map(([a, b]) => [a - (b > 3 ? (b - 3) * 0.6 : 0), b]), [GX0 - 2, GZ1], [GX0 - 2, GZ0]], '#6d9080', '#e8dcb8', 0.25); torn([...edge(8.5, 0.24, 1.5), [GX1 + 2, GZ1], [GX1 + 2, GZ0]], '#74b1b6', '#f6ecd2', 0.4); torn([...edge(11, 0.27, 1.3), [GX1 + 2, GZ1], [GX1 + 2, GZ0]], '#4f8ca0', '#cfe0d2', 0.16);
  const riv = []; for (let i = 0; i <= 60; i++) { const a = GX0 + (9.6 - GX0) * i / 60; riv.push([a, -1.2 + Math.sin(a * 0.3) * 1.5 + a * 0.05]); } torn([...riv.map(([a, b]) => [a, b - 0.65]), ...riv.reverse().map(([a, b]) => [a, b + 0.65])], '#6fa9b0', '#f3e8cc', 0.18);
  if (lake) for (const [k, c, rim] of [[1, '#74b1b6', '#f6ecd2'], [0.72, '#4f8ca0', '#cfe0d2']]) torn(Array.from({ length: 120 }, (_, i) => { const a = i / 120 * 6.283, q = k * (1 + Math.sin(a * 5) * 0.06); return [0.4 + Math.cos(a) * 5.6 * q, -11.4 + Math.sin(a) * 2.7 * q]; }), c, rim, 0.25);
  x.strokeStyle = 'rgba(143,99,38,.45)'; x.lineWidth = 0.09 * GQ; for (const q of [3.4, 3.0, 2.2]) { x.beginPath(); x.arc(X(0), Z(4.2), q * GQ, 0, 7); x.stroke(); } x.fillStyle = 'rgba(181,58,40,.5)'; x.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, q = i % 2 ? 0.8 : 2; x.lineTo(X(Math.cos(a) * q), Z(4.2 + Math.sin(a) * q)); } x.fill(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; x.beginPath(); x.arc(X(Math.cos(a) * 2.6), Z(4.2 + Math.sin(a) * 2.6), 0.14 * GQ, 0, 7); x.fill(); }
  for (let i = 0; i < 260; i++) { const a = GX0 + rnd() * (GX1 - GX0), b = GZ0 + rnd() * (GZ1 - GZ0); x.strokeStyle = P(a); x.lineWidth = 0.07 * GQ; x.beginPath(); x.moveTo(X(a), Z(b)); x.quadraticCurveTo(X(a + 0.4), Z(b - 0.2), X(a + 0.8), Z(b)); x.stroke(); } function P(a) { return a > 10 ? 'rgba(243,234,208,.6)' : a < -8 ? 'rgba(46,70,80,.35)' : 'rgba(143,99,38,.35)'; }
});
function lands(K, end) {
  K.scatter(W.tree, [[-21, -8, 1, 7], [-15.5, -10.5, 2, 6.4, '#5a4a92'], [-20.5, 1.5, 3, 6.4, '#5a4a92'], [-12.6, -5.5, 4, 5.4], [-22, 9.5, 5, 5.6]], { sway: 0.4 }); K.scatter(F.maple, [[-4.6, -9.6, 1, 4.8, '#c8452a'], [4.6, -8.4, 2, 4.8, '#e0852e']], { sway: 0.6 }); if (!end) K.put(F.caveMouth(), { x: 0.4, z: -13.5 }); else { K.put(S.wave(4, 1, 3), { x: 0.6, z: -11.2, bob: 0.07 }); K.scatter(W.crane, [[-14.6, -1.8], [-11.4, -2.6], [-3.8, -13.2]]); }
  K.scatter(A.house, [[-2.2, -5.4, 4.4, 3.6], [6.6, 1.2, 4, 3.3]]); K.scatter(F.stook, [[-5.6, 10.6, 1], [-1.8, 11.8, 2], [2.4, 11, 1], [6, 12.4, 2]]); K.scatter(A.palm, [[8.4, -4, 4.8, 0.7], [7.8, 7.4, 4.6, 0.8]], { sway: 1 });
  for (const [i, [x, z, w, h]] of [[14, 9.4, 5, 1.3], [20, 4, 5, 1.3], [13.6, -4, 4, 1.1], [21, -6, 5, 1.3], [19, 12.6, 5, 1.4]].entries()) K.put(S.wave(w, h, i + 2), { x, z, bob: 0.07 }); K.scatter(S.karst, [[15.5, -14, 11, 5, 4], [22, -12.5, 16, 5.6, 4.8]]); K.put(S.wreck(true), { x: 14.6, z: 2.2 });
}
const page = (ctx, o) => createPage(ctx, { stage: { ground: '#dcc088', shadow: '#5a3418' }, print: (s) => print(s, o.lake), calm: true, start: [0, 4.6], bounds: { x0: -18, x1: 18, z0: -4, z1: 9 }, exit: false, music: [VILLAGE], ...o });

export function createPrologue(ctx) {
  const V = T.pro, K = page(ctx, { id: 'mo', title: V.title, kicker: V.kicker }); lands(K); const { stage, player, audio, fx } = K;
  const foes = [K.put(coil(6.4, 3.4, 1.5), { x: 17, z: -1.6, sharp: true, manual: true, bob: 0.15 }), K.put(F.foxling(), { x: 2.6, z: -5.6, sharp: true, manual: true }), K.put(W.stump(), { x: -14.4, z: 1.4, sharp: true, manual: true, scale: 1.9 })];
  K.play(function* () { player.control = false; K.input.clear(); for (const [i, s] of V.lines.entries()) { const f = foes[i - 2]; if (f) { stage.raise(f, true); audio.roar(); stage.shake(0.12); player.A.face = f.x > 0 ? 1 : -1; } if (i === 5) { player.A.swing(); audio.drum(1); fx.burst(player.x, 3, player.z, GOLD, { n: 24 }); } yield K.hud.story(s); } yield* K.turn(); });
  return K.finish();
}
export function createEnding(ctx) {
  const V = T.end, K = page(ctx, { id: 'ket', lake: true, title: V.title, kicker: V.kicker, start: [1.9, 4] }); lands(K, true); const { stage, player, audio, fx, r } = K;
  const king = W.createKing(stage, { x: -1.9, y: 0, z: 3.8 }); K.ticks.push((dt) => king.animate(dt)); K.put(S.drum(), { x: 0, z: 6.6, sharp: true, scale: 1.2 });
  const isl = ['dau', 'than', 'duoi'].map((k, i) => K.put(S.islands[k](), { x: [15, 21.4, 16.4][i], z: [-1.4, 1.6, 7][i], manual: true, scale: 0.72 }));
  const looks = [['#a5603a', 'non'], ['#3f7a78', 'long', 0.96], ['#c8902f', 'cut', 0.7], ['#8f3a4a', 'khan'], ['#6d5a78', 'bui', 0.98, true], ['#f6eedc', 'long', 0.96, false, '#dba63f']], folk = looks.map((a, i) => { const [x, z] = [[-6.2, 2.4], [-5.6, 6.2], [-3, 8], [3, 8.2], [5.4, 6.2], [5.6, 3]][i]; return K.folk(A.person(...a), { x, z, sharp: true }); });
  K.play(function* () {
    player.control = false; K.input.clear(); stage.raise(king.root, true); yield 0.6; for (const [i, s] of V.lines.entries()) { if (i === 0) for (const [k, p] of isl.entries()) stage.raise(p, true, k * 0.3); if (i === 1) fx.burst(0.4, 3, -9, ['#7cc0c4', '#f3ead0'], { n: 26 }); if (i === 3) { king.cast = 0.6; player.A.swing(); audio.drum(1.2); fx.burst(0, 3, 6, GOLD, { n: 40, up: 11 }); } yield K.hud.story(s); }
    folk.forEach((f, i) => { const { x, z } = f.p; f.go([[x * 0.85, z + 0.4], [x * 1.05, z - 0.3]], true, 1.6); }); for (let i = 0; i < 6; i++) { audio.drum(0.9, 0, i % 2 ? 84 : 66); player.A.swing(); fx.burst((r() - 0.5) * 14, 5, 2 + r() * 5, [...GOLD, '#b53a28', '#2f8f83'], { n: 14, up: 6 }); yield 0.55; } audio.good(); K.G.over = true; K.G.phase = 'done'; ctx.onWin();
  });
  return K.finish();
}
