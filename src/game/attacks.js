// Đòn đánh dùng chung, đòn nào cũng có vệt mực đỏ báo trước.
import { tween } from './script.js';
/** Ném một vật theo đường cong tới (x, z), rơi xuống thì bật thẻ `up` lên. */
export function* lob(K, { from, x, z, art, up, cols, dur = 1.15, r = 1.7, high = 6, sound = 'splash', stay = 0.5 }) {
  const { stage, fx, audio, player } = K, m = K.warn({ x, z, r, dur }), [x0, y0, z0] = from, b = K.put(art, { x: x0, z: z0, y: y0, float: true, sharp: true, open: 1, manual: true, base: false });
  yield* tween(dur, (u) => { b.x = x0 + (x - x0) * u; b.z = z0 + (z - z0) * u; b.y = y0 * (1 - u) + Math.sin(u * Math.PI) * high; b.rot = u * 5 * (b.spin || 0); }, (u) => u); stage.remove(b); m.done = true;
  audio[sound](); fx.burst(x, 0.3, z, cols, { n: 14 }); if (K.near(x, z, r + 0.2)) player.hurt(x);
  if (up) { const s = K.put(up, { x, z, sharp: true, open: 0, manual: true }); stage.raise(s, true); yield stay; stage.raise(s, false); yield 0.6; stage.remove(s); }
}
/** Trồi từ đất lên: gai rễ. */
export function* erupt(K, { x, z, art, cols, dur = 1.1, r = 1.7, stay = 0.6 }) {
  const m = K.warn({ x, z, r, dur }); yield dur; m.done = true; if (K.G.over) return; const s = K.put(art, { x, z, sharp: true, open: 0, manual: true }); K.stage.raise(s, true); K.audio.thud(); K.stage.shake(0.14); K.fx.burst(x, 0.4, z, cols, { n: 12 });
  if (K.near(x, z, r + 0.2)) K.player.hurt(x); yield stay; K.stage.raise(s, false); yield 0.6; K.stage.remove(s);
}
/** Một dải quét ngang nửa sân: near = nửa gần. pieces là các thẻ chạy theo. */
export function* sweep(K, { near, arts, cols, v = 19, dur = 1.35, sound = 'splash', dir = K.r() < 0.5 ? 1 : -1 }) {
  const { stage, fx, player, B, r } = K, d = (B.z1 - B.z0) / 2, z = near ? B.z1 - d / 2 : B.z0 + d / 2, half = (B.x1 - B.x0) / 2, m = K.warn({ x: 0, z, w: half * 2, d: d - 0.2, dur });
  const w = arts.map((a, i) => { const p = K.put(a, { x: -dir * (half + 5) - dir * i * 1.4, z: z + (i % 2 ? 0.8 : -0.4), sharp: true, open: 0, manual: true, twoSided: true }); p.flip = dir * (i ? 0.75 : 0.92); return p; });
  for (const p of w) stage.raise(p, true, 0.35); yield dur; K.audio[sound](); let hit = false;
  for (let x = w[0].x; Math.abs(x) <= half + 6; x += dir * v / 60) { w.forEach((p, i) => { p.x = x - dir * i * 1.4; }); if (r() < 0.35) fx.burst(x, 0.4, z, cols, { n: 2, v: 4, up: 6 }); if (!hit && Math.abs(player.x - x) < 1.6 && Math.abs(player.z - z) < d / 2) hit = player.hurt(x - dir); yield 0; }
  m.done = true; for (const p of w) stage.raise(p, false); yield 0.7; for (const p of w) stage.remove(p);
}
/** Gõ đúng nhịp: vòng mực co lại, bấm khi nó chạm vành vàng. Trả về true nếu trúng nhịp. */
export function* beat(K, { x, y, z, reach = 3, lead = 1.15, win = 0.26, r = 1.5 }) {
  const N = { x, y, z, r, u: 0, win: win / lead, res: null }; K.rings.push(N); let t = 0, pressed = null; const old = K.player.onUse;
  K.player.onUse = () => { if (!K.near(x, z, reach)) return false; if (pressed === null && t > lead * 0.35) pressed = t; K.player.A.swing(); return true; };
  while (t < lead + win && pressed === null) { t += 1 / 60; N.u = t / lead; yield 0; }
  const ok = pressed !== null && Math.abs(pressed - lead) <= win; N.res = ok ? 1 : -1; N.t = 0; if (K.player.onUse !== old) K.player.onUse = old; K.jobs.run((function* () { yield 0.3; K.rings.splice(K.rings.indexOf(N), 1); })()); return ok;
}
export function useRings(K) {
  K.rings = []; K.stage.overlays.push((g) => { for (const N of K.rings) { const [sx, sy, k] = K.stage.proj(N.x, N.y, N.z), S = K.stage.S * k, on = Math.abs(N.u - 1) <= N.win; const ring = (q, c, w, a = 1) => { g.globalAlpha = a; g.beginPath(); g.ellipse(sx, sy, q * S, q * S * 0.62, 0, 0, 6.3); g.strokeStyle = c; g.lineWidth = w * S; g.stroke(); };
    ring(N.r, '#3c201a', 0.34, 0.8); ring(N.r, on ? '#fff0b8' : '#e6b64a', on ? 0.28 : 0.2); if (N.res === null) { const q = N.r * (1 + Math.max(0, 1 - N.u) * 2.4); ring(q, '#3c201a', 0.26, 0.7); ring(q, on ? '#ffd66b' : '#f3e4c0', 0.15); } else if (N.res > 0) ring(N.r * 1.25, '#fff0b8', 0.3); else ring(N.r, '#b53a28', 0.3); } });
}
