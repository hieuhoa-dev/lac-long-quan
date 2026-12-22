// Biển Đông: thuyền lễ kiểu trống đồng, núi đá vôi, sóng, san hô, chim, lò than, trống đồng, ba hòn đảo cuối truyện.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { cut, memo } from './cut.js';
const D = P2.draw2, leaf = P2.fillLeaf, limb = P2.fillLimb;
export const SEA = { ground: '#6fa3ac', wash: ['#5f97a6', '#5f97a6', '#83b5b4', '#4d8499'], deep: '#3f7690', foam: '#f3ead0', shadow: '#173c52', wood: '#c4843f', woodD: '#8c5327', woodL: '#dca55c', red: '#b53a28', cream: '#f3e4c0', rock: '#a9a48c', rockD: '#77775f', moss: '#6d8a4a', mossD: '#4d6b3d', coral: '#dd6a4a', sand: '#ecd6a0', gold: '#dba63f', goldD: '#8f6326' };

export function printSea(stage) {
  stage.printGround(({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes }) => {
    washes(SEA.wash);
    // các dải nước giấy chồng nhau, mỗi dải một mép lượn có viền bọt, đậm dần về phía xa
    const rows = 9; for (let i = 0; i < rows; i++) {
      const z0 = GZ0 + (GZ1 - GZ0) * (i + 0.6) / rows, ph = rnd() * 6, col = i % 2 ? P2.rgba(SEA.deep, 0.34) : P2.rgba('#8fc0ba', 0.28), y = (a) => z0 + Math.sin(a * 0.21 + ph) * 0.9 + Math.sin(a * 0.47 + ph * 2) * 0.45;
      x.beginPath(); for (let a = GX0; a <= GX1; a += 0.6) (a === GX0 ? x.moveTo : x.lineTo).call(x, X(a), Z(y(a))); x.lineTo(W, Z(z0 + 4.2)); x.lineTo(0, Z(z0 + 4.2)); x.closePath(); const gr = x.createLinearGradient(0, Z(z0 - 1), 0, Z(z0 + 4.2)); gr.addColorStop(0, col); gr.addColorStop(1, P2.rgba(i % 2 ? SEA.deep : '#8fc0ba', 0)); x.fillStyle = gr; x.fill();
      x.beginPath(); for (let a = GX0; a <= GX1; a += 0.6) (a === GX0 ? x.moveTo : x.lineTo).call(x, X(a), Z(y(a))); x.strokeStyle = P2.rgba(SEA.foam, 0.6); x.lineWidth = 0.13 * GQ; x.stroke();
    }
    // sóng cuộn kiểu hoa văn: ba vòng cung lồng nhau, gom thành từng đám
    x.lineCap = 'round';
    for (let c = 0; c < 30; c++) { const cx = GX0 + rnd() * (GX1 - GX0), cz = GZ0 + rnd() * (GZ1 - GZ0); for (let i = 0; i < 5; i++) { const a = X(cx + (rnd() - 0.5) * 8), b = Z(cz + (rnd() - 0.5) * 4); for (let k = 0; k < 3; k++) { x.strokeStyle = P2.rgba(k === 1 ? SEA.deep : SEA.foam, k === 1 ? 0.5 : 0.72); x.lineWidth = 0.11 * GQ; x.beginPath(); x.ellipse(a, b, (0.95 - k * 0.28) * GQ, (0.7 - k * 0.2) * GQ, 0, Math.PI, 0); x.stroke(); } } }
    for (let k = 0; k < 420; k++) { const a = X(GX0 + rnd() * (GX1 - GX0)), b = Z(GZ0 + rnd() * (GZ1 - GZ0)), l = (0.4 + rnd() * 0.9) * GQ; x.strokeStyle = P2.rgba(k % 3 ? SEA.foam : SEA.deep, 0.5); x.lineWidth = 0.08 * GQ; x.beginPath(); x.moveTo(a - l / 2, b); x.quadraticCurveTo(a, b - 0.14 * GQ, a + l / 2, b); x.stroke(); }
  });
}

/** Hoa văn Đông Sơn: dải răng cưa + vòng tròn tiếp tuyến. */
const band = (g, ink, x0, x1, y, h, c1, c2) => { g.fillStyle = ink(c1, 'print'); D.rect(g, x0, y, x1 - x0, h); g.fillStyle = ink(c2, 'print'); const s = h * 1.05; for (let a = x0; a < x1 - s * 0.5; a += s) D.poly(g, [[a, y], [a + s, y], [a + s / 2, y + h * 0.78]]); };
const rings = (g, x0, x1, y, r, c) => { g.strokeStyle = c; g.lineWidth = r * 0.24; for (let a = x0; a <= x1; a += r * 3) { g.beginPath(); g.arc(a, y, r, 0, 6.3); g.stroke(); g.beginPath(); g.moveTo(a + r, y); g.lineTo(a + r * 2, y); g.stroke(); } };

/** Mạn thuyền: thân dài, mũi và đuôi cong hình đầu chim. near: mạn gần, thấp hơn để thấy sàn. */
export const hull = memo((half, near) => cut((g, ink) => {
  const top = near ? 1.05 : 1.35, e = half + 0.2;
  for (const s of [-1, 1]) {
    g.fillStyle = ink(SEA.woodD); limb(g, s * (e - 0.8), 0.7, s * (e + 2.8), 0.6, s * (e + 3.1), near ? 3.0 : 3.9, 1.7, 0.7);
    g.fillStyle = ink(SEA.wood); D.ell(g, s * (e + 2.95), near ? 3.1 : 4.0, 0.62, 0.55);
    g.fillStyle = ink(SEA.gold); D.poly(g, [[s * (e + 3.35), (near ? 3.3 : 4.2)], [s * (e + 3.35), (near ? 2.8 : 3.7)], [s * (e + 4.5), (near ? 2.75 : 3.6)]]);
    g.fillStyle = ink(SEA.red); for (const [a, l] of [[1.2, 1.3], [1.55, 1.4], [1.9, 1.25]]) leaf(g, s * (e + 2.75), near ? 3.4 : 4.3, l, s > 0 ? Math.PI - a + 0.55 : a - 0.55, 0.2);
    g.fillStyle = ink(SEA.cream, 'print'); D.ell(g, s * (e + 3.05), near ? 3.2 : 4.1, 0.2, 0.2); g.fillStyle = ink('#2a1820', 'print'); D.ell(g, s * (e + 3.08), near ? 3.2 : 4.1, 0.09, 0.09);
  }
  g.fillStyle = ink(SEA.woodD); D.poly(g, [[-e + 0.6, 0], [e - 0.6, 0], [e + 0.6, top * 0.75], [e, top], [-e, top], [-e - 0.6, top * 0.75]]);
  g.fillStyle = ink(SEA.wood); D.rect(g, -e, top - 0.34, 2 * e, 0.34, 0.08); band(g, ink, -e + 0.3, e - 0.3, 0.2, 0.42, SEA.cream, SEA.red); rings(g, -e + 0.6, e - 0.5, top - 0.17, 0.085, P2.rgba(SEA.cream, 0.9));
}, { w: 2 * half + 11, h: 6, res: 30, simplify: 0.6, name: 'mạn thuyền' }));

export function buildBoat(stage, { half = 13, z0 = 0.5, z1 = 7.4, h = 0.9 } = {}) {
  const w = 2 * half, d = z1 - z0, pts = [[-w / 2, 0], [w / 2, 0], [w / 2, d], [-w / 2, d]];
  const print = stage.memo('deck', () => { const pr = P2.printCard(pts, { pxPerUnit: stage.Q, sheet: stage.sheet, seed: 5, paint: (P) => {
    const g = P.g, n = 9, r = P2.rng(12); P.fill(SEA.woodL);
    for (let i = 0; i < n; i++) { const y = d * i / n; P.layer((q) => { q.fillStyle = P2.shade(i % 2 ? SEA.woodL : '#cf9650', (r() - 0.5) * 0.12); q.fillRect(-w / 2 - 1, y + 0.03, w + 2, d / n - 0.06); }, SEA.woodL, { depth: 0.6 });
      g.strokeStyle = P2.rgba(SEA.woodD, 0.35); g.lineWidth = 0.035; for (let k = 0; k < 9; k++) { const a = -w / 2 + r() * w, l = 1 + r() * 3, b = y + (0.2 + r() * 0.6) * d / n; g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + l / 2, b + 0.05, a + l, b); g.stroke(); }
      g.fillStyle = P2.rgba(SEA.woodD, 0.8); for (let k = 0; k < 5; k++) { const a = -w / 2 + ((k + (i % 2) * 0.5) / 5) * w + 0.6; g.fillRect(a, y, 0.045, d / n); g.beginPath(); g.arc(a - 0.2, y + d / n / 2, 0.05, 0, 7); g.arc(a + 0.25, y + d / n / 2, 0.05, 0, 7); g.fill(); } }
    // mặt trời trống đồng in giữa sàn
    const cy = d / 2; g.save(); g.globalAlpha = 0.55; g.translate(0, cy); g.scale(1, 1); g.strokeStyle = SEA.red; g.lineWidth = 0.1; for (const q of [2.75, 2.45, 1.7]) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); }
    g.fillStyle = SEA.red; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, q = i % 2 ? 0.55 : 1.55; (i ? g.lineTo : g.moveTo).call(g, Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.fill(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; g.beginPath(); g.arc(Math.cos(a) * 2.08, Math.sin(a) * 2.08, 0.13, 0, 7); g.fill(); } g.restore();
  } });
  const c = stage.mk(pr.canvas.width, pr.canvas.height); { const x = c.getContext('2d'); if ('filter' in x) x.filter = stage.grade; x.drawImage(pr.canvas, 0, 0); } return c; });
  const far = stage.piece(...hull(half, false), { x: 0, z: z0 - 0.02, sharp: true }), near = stage.piece(...hull(half, true), { x: 0, z: z1 + 0.05, sharp: true });
  const rise = () => Math.min(1, Math.max(0, far.spring.p));
  stage.layers.push({ z: z0, draw: (g) => { const r = rise(), q = [[-half, z0], [half, z0], [half, z1], [-half, z1]]; g.fillStyle = '#c98f4c'; g.beginPath(); q.forEach(([x, z], i) => { const p = stage.proj(x, h * r, z); (i ? g.lineTo : g.moveTo).call(g, p[0], p[1]); }); g.closePath(); g.fill();
      P2.drawSurface2D(g, stage.proj, { print, o: [-half, h * r, z0], u: [w, 0, 0], v: [0, 0, d], strips: 9, shade: 0 }); },
    under: (g) => { const r = rise(), P = stage.proj; g.fillStyle = SEA.shadow; for (const [o, a] of [[0, 0.2], [0.35, 0.14], [0.7, 0.09]]) { g.globalAlpha = a * r; g.beginPath(); for (const [i, [x, z]] of [[-half - 1 - o, z0 - o], [half + 1.8 + o, z0 - o], [half + 1.2 + o, z1 + 1 + o], [-half + 0.4 - o, z1 + 1 + o]].entries()) { const [a1, b1] = P(x, 0, z); (i ? g.lineTo : g.moveTo).call(g, a1, b1); } g.closePath(); g.fill(); } } });
  stage.walk.add({ heightAt: (x, z) => (Math.abs(x) < half && z > z0 && z < z1 ? h : null) }); stage.walk.block(() => true);
  return { half, z0, z1, h, rise, far, near };
}

export const karst = memo((seed, w, h) => { const r = P2.rng(seed), n = 3, mid = 1, peaks = Array.from({ length: n }, (_, i) => [(i - 1) * w * 0.27 + (r() - 0.5) * 0.4, i === mid ? h : h * (0.5 + 0.28 * r()), w * (i === mid ? 0.21 : 0.17)]);
  return cut((g, ink) => {
    const rr = P2.rng(seed + 1);
    for (const [i, [x, t, q]] of [peaks[1], peaks[0], peaks[2]].entries()) {
      g.fillStyle = ink(['#bdb698', SEA.rock, '#b0a98c'][i]); g.beginPath(); g.moveTo(x - q * 1.05, 0); g.bezierCurveTo(x - q * 1.25, t * 0.5, x - q * 0.8, t, x, t); g.bezierCurveTo(x + q * 0.85, t, x + q * 1.2, t * 0.5, x + q * 1.05, 0); g.closePath(); g.fill();
      g.strokeStyle = P2.rgba(SEA.rockD, 0.8); g.lineWidth = 0.09; for (let k = 0; k < 5; k++) { const a = x + (k - 2) * q * 0.4, y = t * (0.16 + rr() * 0.22); g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo(a + 0.14, y + t * 0.14, a - 0.05, y + t * (0.22 + rr() * 0.14)); g.stroke(); }
      g.fillStyle = ink(i ? SEA.moss : SEA.mossD); D.ell(g, x, t * 0.93, q * 0.72, t * 0.12); g.fillStyle = ink(i ? SEA.mossD : SEA.moss); D.ell(g, x - q * 0.55, t * 0.77, q * 0.45, t * 0.09); D.ell(g, x + q * 0.5, t * 0.7, q * 0.42, t * 0.08);
      g.fillStyle = ink('#a5ba68', 'print'); for (let k = 0; k < 9; k++) D.ell(g, x + (rr() - 0.5) * q * 1.1, t * (0.9 + rr() * 0.1), 0.13, 0.09);
      for (const s of [-0.35, 0.2]) { g.fillStyle = ink('#7a5230', 'print'); D.rect(g, x + s * q, t * 0.98, 0.07, 0.4); }
    }
    for (const [k, c] of [[1, SEA.foam], [0.66, SEA.deep], [0.4, '#a9d0c4']]) { g.fillStyle = ink(c); g.beginPath(); for (let a = -w * 0.5 + 0.5; a <= w * 0.5 - 0.4; a += 0.95) { g.moveTo(a + 0.62 * k, 0); g.ellipse(a, 0, 0.62 * k, 0.78 * k, 0, 0, 6.3); } g.fill(); }
  }, { w: w * 1.15, h: h * 1.12, res: 36, name: 'núi đá vôi' }); });
/** Thuyền chài bị phá: thân gãy, buồm rách. */
export const wreck = memo((flip) => cut((g, ink) => {
  g.save(); g.scale(flip ? -1 : 1, 1); g.fillStyle = ink('#7a4a2a'); D.poly(g, [[-0.12, 0.6], [0.14, 0.6], [0.95, 4.3], [0.78, 4.4]]);
  g.fillStyle = ink('#d9a24a'); D.poly(g, [[0.2, 1.3], [0.86, 4.1], [2.3, 3.1], [1.9, 2.7], [2.2, 2.3], [1.6, 2.0], [1.75, 1.5], [0.9, 1.15]]); g.fillStyle = ink('#b5762f', 'print'); for (const y of [1.7, 2.3, 2.9, 3.5]) D.poly(g, [[0.25 + y * 0.1, y], [1.9 - (y - 1.5) * 0.1, y - 0.25], [1.9 - (y - 1.5) * 0.1, y - 0.15], [0.27 + y * 0.1, y + 0.1]]);
  g.fillStyle = ink(SEA.woodD); D.poly(g, [[-2.1, 0], [1.1, 0], [1.5, 0.5], [1.15, 0.8], [1.6, 1.05], [-2.0, 1.0], [-2.9, 1.7]]); g.fillStyle = ink(SEA.wood); D.poly(g, [[-2.6, 1.36], [-2.0, 0.78], [1.3, 0.82], [1.6, 1.05], [-1.95, 1.05], [-2.9, 1.7]]);
  g.fillStyle = ink(SEA.foam); g.beginPath(); for (let a = -2.3; a < 1.9; a += 0.55) { g.moveTo(a + 0.4, 0); g.ellipse(a, 0, 0.4, 0.42, 0, 0, 6.3); } g.fill(); g.restore();
}, { w: 6.4, h: 4.6, name: 'thuyền vỡ' }));
/** Cá chuồn nhảy khỏi mặt nước. */
export const flyfish = memo(() => cut((g, ink) => { g.fillStyle = ink('#e0925a'); leaf(g, -0.2, 0.75, 1.1, 2.5, 0.24); leaf(g, 0.1, 0.75, 1.0, 1.9, 0.24); g.fillStyle = ink('#f0dfb4'); D.ell(g, 0, 0.6, 0.85, 0.28, 0.2); D.poly(g, [[-0.7, 0.5], [-1.4, 0.75], [-1.2, 0.4], [-1.4, 0.05]]); g.fillStyle = ink('#c8553a', 'print'); D.ell(g, 0.1, 0.7, 0.6, 0.07, 0.2); g.fillStyle = ink('#2a1820', 'print'); D.ell(g, 0.58, 0.77, 0.06, 0.06); }, { w: 3, h: 1.7, name: 'cá chuồn' }));
/** Sóng dựng: hàng vòng cung chồng nhau kiểu vảy sóng. */
export const wave = memo((w, h, seed = 1, cols = [SEA.deep, '#5d9aa8', '#a9d0c4']) => cut((g, ink) => {
  const r = P2.rng(seed), n = Math.max(2, Math.round(w / (h * 1.25))), s = w / n;
  for (let i = 0; i < n; i++) { const x = -w / 2 + s * (i + 0.5), q = s * 0.62, t = h * (0.8 + r() * 0.2); for (const [k, c] of [[1, SEA.foam], [0.84, cols[0]], [0.62, SEA.foam], [0.5, cols[1]], [0.3, cols[2]]]) { g.fillStyle = ink(c); g.beginPath(); g.ellipse(x, 0, q * k * 0.98, t * k, 0, 0, Math.PI); g.closePath(); g.fill(); } }
}, { w: w * 1.3, h: h * 1.05, res: 40, name: 'sóng' }));
/** Sóng dữ quét ngang sàn: đầu sóng cuộn về một phía. */
export const crest = memo(() => cut((g, ink) => {
  g.fillStyle = ink(SEA.foam); g.beginPath(); g.moveTo(-3.2, 0); g.bezierCurveTo(-2.2, 1, -1.8, 4.6, 0.8, 4.7); g.bezierCurveTo(2.7, 4.7, 3.2, 3.2, 2.5, 2.4); g.bezierCurveTo(2.1, 2.0, 1.4, 2.5, 1.7, 3.0); g.bezierCurveTo(0.6, 3.2, 0.7, 1.0, 2.2, 0); g.closePath(); g.fill();
  g.fillStyle = ink('#2f6788'); g.beginPath(); g.moveTo(-2.8, 0); g.bezierCurveTo(-1.9, 1, -1.4, 4.1, 0.7, 4.2); g.bezierCurveTo(0.0, 3.6, 0.0, 1.2, 1.4, 0); g.closePath(); g.fill();
  g.fillStyle = ink('#5b9fb0'); g.beginPath(); g.moveTo(-1.8, 0); g.bezierCurveTo(-1.2, 0.8, -1.0, 2.8, -0.1, 3.3); g.bezierCurveTo(-0.4, 2.6, -0.2, 1.0, 0.7, 0); g.closePath(); g.fill();
  g.fillStyle = ink(SEA.foam); for (const [x, y, q] of [[2.6, 2.6, 0.42], [2.1, 2.2, 0.3], [2.9, 3.3, 0.34], [-2.6, 0.3, 0.5], [-1.7, 0.25, 0.42], [1.4, 0.3, 0.46], [2.1, 0.25, 0.34], [0.4, 0.22, 0.4]]) D.ell(g, x, y, q, q * 0.9);
}, { w: 7.6, h: 4.9, res: 46, name: 'sóng dữ' }));
export const spout = memo(() => cut((g, ink) => {
  g.fillStyle = ink('#2f6788'); D.poly(g, [[-0.9, 0], [0.9, 0], [0.55, 3], [-0.55, 3]]); g.fillStyle = ink('#5b9fb0'); D.poly(g, [[-0.4, 0], [0.35, 0], [0.2, 3], [-0.25, 3]]);
  g.fillStyle = ink(SEA.foam); for (const [x, y, q] of [[0, 3.6, 0.75], [-0.75, 3.1, 0.5], [0.75, 3.1, 0.5], [-0.9, 0.25, 0.42], [-0.3, 0.2, 0.4], [0.3, 0.2, 0.4], [0.9, 0.25, 0.42]]) D.ell(g, x, y, q, q * 0.92);
}, { w: 3, h: 4.5, res: 46, name: 'cột nước' }));
export const blob = memo(() => cut((g, ink) => { g.fillStyle = ink(SEA.foam); D.ell(g, 0, 0.62, 0.6, 0.6); g.fillStyle = ink('#2f6788'); D.ell(g, 0, 0.6, 0.48, 0.48); g.fillStyle = ink('#8fc6c4', 'print'); D.ell(g, -0.15, 0.76, 0.17, 0.13); }, { w: 1.4, h: 1.3, name: 'cầu nước' }));
export const coral = memo((seed, c = SEA.coral) => { const r0 = P2.rng(seed); return cut((g, ink) => { const r = P2.rng(seed); g.fillStyle = ink(SEA.rockD); D.ell(g, 0, 0.25, 1.5, 0.5); for (let i = 0; i < 6; i++) { const x = -1 + i * 0.4, a = (i - 2.5) * 0.35, L = 1.5 + r() * 1.1; g.fillStyle = ink(i % 2 ? c : P2.shade(c, -0.18)); limb(g, x, 0.2, x + a * 0.3, L * 0.6, x + a * 1.5, L, 0.42, 0.34); limb(g, x + a * 0.5, L * 0.5, x + a + 0.35, L * 0.6, x + a + 0.45, L * 0.88, 0.28, 0.26); } g.fillStyle = ink(P2.mix(c, '#fff0d0', 0.55), 'print'); for (let i = 0; i < 14; i++) D.ell(g, -1.3 + r() * 2.7, 0.7 + r() * 1.5, 0.06, 0.06); }, { w: 5.4, h: 3.4, name: 'san hô' }); });
export const gull = memo(() => cut((g, ink) => { g.fillStyle = ink('#f6ecd2'); leaf(g, 0.1, 0.55, 1.4, 2.6, 0.2); leaf(g, 0, 0.55, 1.4, 0.55, 0.2); g.fillStyle = ink('#e8d8b4'); D.ell(g, 0, 0.5, 0.5, 0.2, 0.1); D.ell(g, 0.5, 0.6, 0.2, 0.17); g.fillStyle = ink('#e08a35'); D.poly(g, [[0.66, 0.66], [0.66, 0.52], [0.95, 0.55]]); g.fillStyle = ink('#3a3040', 'print'); D.ell(g, 0.55, 0.64, 0.035, 0.035); D.ell(g, -1.05, 1.18, 0.12, 0.06, 2.6); D.ell(g, 1.05, 1.2, 0.12, 0.06, 0.6); }, { w: 3, h: 1.6, name: 'hải âu' }));
/** Lò than: vạc đồng ba chân. */
export const brazier = memo(() => cut((g, ink) => {
  g.fillStyle = ink(SEA.goldD); for (const x of [-0.75, 0, 0.75]) D.poly(g, [[x - 0.13, 0], [x + 0.13, 0], [x * 0.7 + 0.2, 1.1], [x * 0.7 - 0.2, 1.1]]);
  g.fillStyle = ink('#3a2420'); D.ell(g, 0, 1.5, 1.05, 0.34); g.fillStyle = ink('#e2521f'); for (const [x, q] of [[-0.6, 0.27], [-0.15, 0.32], [0.35, 0.3], [0.7, 0.22]]) D.ell(g, x, 1.68, q, q * 0.8);
  g.fillStyle = ink(SEA.gold); g.beginPath(); g.moveTo(-1.2, 1.5); g.bezierCurveTo(-1.1, 0.4, 1.1, 0.4, 1.2, 1.5); g.closePath(); g.fill(); D.rect(g, -1.28, 1.4, 2.56, 0.22, 0.08);
  band(g, ink, -0.95, 0.95, 1.05, 0.2, SEA.goldD, SEA.gold); g.fillStyle = ink(SEA.goldD); D.ell(g, -1.2, 1.2, 0.17, 0.22); D.ell(g, 1.2, 1.2, 0.17, 0.22);
}, { w: 3, h: 2.2, name: 'lò than' }));
export const flame = memo((c1, c2, h) => cut((g, ink) => { g.fillStyle = ink(c1); leaf(g, 0, 0, h, Math.PI / 2, 0.34); leaf(g, -0.2, 0, h * 0.7, Math.PI / 2 + 0.35, 0.32); leaf(g, 0.2, 0, h * 0.72, Math.PI / 2 - 0.35, 0.32); g.fillStyle = ink(c2); leaf(g, 0, 0, h * 0.62, Math.PI / 2, 0.32); }, { w: 2.2, h: h * 1.05, name: 'lửa', layer: { depth: 0.4 } }));
export const drum = memo(() => cut((g, ink) => {
  g.fillStyle = ink(SEA.goldD); D.poly(g, [[-0.95, 0], [0.95, 0], [0.72, 0.62], [-0.72, 0.62]]); g.fillStyle = ink(SEA.gold); D.poly(g, [[-0.72, 0.55], [0.72, 0.55], [1.02, 1.1], [1.02, 1.42], [-1.02, 1.42], [-1.02, 1.1]]);
  band(g, ink, -0.85, 0.85, 0.08, 0.2, SEA.gold, SEA.goldD); band(g, ink, -0.95, 0.95, 1.12, 0.2, SEA.goldD, SEA.gold); g.fillStyle = ink('#ecc065'); D.ell(g, 0, 1.5, 1.12, 0.36); g.strokeStyle = SEA.goldD; g.lineWidth = 0.05; for (const k of [0.8, 0.5]) { g.beginPath(); g.ellipse(0, 1.5, 1.12 * k, 0.36 * k, 0, 0, 6.3); g.stroke(); } g.fillStyle = ink(SEA.goldD, 'print'); D.ell(g, 0, 1.5, 0.3, 0.1);
}, { w: 2.5, h: 1.95, name: 'trống đồng' }));
export const basket = memo(() => cut((g, ink) => { g.fillStyle = ink('#2e2830'); for (const [x, q] of [[-0.45, 0.3], [0, 0.36], [0.45, 0.3]]) D.ell(g, x, 1.0, q, q * 0.85); g.fillStyle = ink('#b98a48'); D.poly(g, [[-0.6, 0], [0.6, 0], [0.8, 0.95], [-0.8, 0.95]]); g.fillStyle = ink('#8a6230', 'print'); for (let k = 0; k < 4; k++) D.rect(g, -0.75, 0.1 + k * 0.22, 1.5, 0.06); }, { w: 1.8, h: 1.4, name: 'sọt than' }));
/** Ba hòn đảo ở kết truyện: Cẩu Đầu Sơn (dáng đầu chó), Cẩu Đầu Thủy (cồn cát), Bạch Long Vĩ (đuôi rồng trắng). */
export const islands = {
  dau: memo(() => cut((g, ink) => { g.fillStyle = ink(SEA.rockD); D.ell(g, 0, 0.6, 3.2, 0.9); g.fillStyle = ink('#b7ad8c'); D.poly(g, [[-2.2, 0.3], [-1.9, 2.4], [-1.7, 4.1], [-0.9, 3.5], [0.3, 3.5], [0.8, 4.1], [1.1, 2.9], [2.7, 2.2], [2.9, 1.5], [1.4, 1.2], [1.8, 0.3]]); g.fillStyle = ink(SEA.moss); D.ell(g, -0.4, 3.4, 1.0, 0.4); D.ell(g, 1.9, 2.2, 0.7, 0.22, -0.4); g.fillStyle = ink('#3a3040', 'print'); D.ell(g, 0.5, 2.75, 0.18, 0.14); D.ell(g, 2.7, 1.95, 0.16, 0.12); g.fillStyle = ink(SEA.foam); for (let x = -2.8; x < 3; x += 0.6) D.ell(g, x, 0.15, 0.38, 0.3); }, { w: 7, h: 4.4, name: 'Cẩu Đầu Sơn' })),
  than: memo(() => cut((g, ink) => { g.fillStyle = ink(SEA.sand); D.ell(g, -1, 0.4, 2.4, 1.0); D.ell(g, 1.3, 0.35, 2.2, 1.3); g.fillStyle = ink('#d9b878', 'print'); D.ell(g, 1.2, 1.0, 1.1, 0.1); D.ell(g, -1.2, 0.85, 1.0, 0.1); for (const [x, h, a] of [[-1.1, 3.0, -0.2], [1.5, 3.5, 0.25]]) { g.fillStyle = ink('#8a5a30'); limb(g, x, 0.9, x + a, h * 0.6, x + a * 2.4, h, 0.32, 0.2); g.fillStyle = ink(SEA.moss); for (let i = 0; i < 6; i++) leaf(g, x + a * 2.4, h, 1.25, 0.1 + i * 0.6, 0.17); } g.fillStyle = ink(SEA.foam); for (let x = -3; x < 3.4; x += 0.6) D.ell(g, x, 0.15, 0.38, 0.28); }, { w: 7.4, h: 4.9, name: 'Cẩu Đầu Thủy' })),
  duoi: memo(() => cut((g, ink) => { g.fillStyle = ink(SEA.rockD); D.ell(g, 0, 0.45, 3.2, 0.8); g.fillStyle = ink('#f3ead2'); g.beginPath(); g.moveTo(-3, 0.4); g.bezierCurveTo(-2, 2.6, 0, 2.6, 1, 1.6); g.bezierCurveTo(1.8, 1.0, 2.2, 2.2, 1.7, 3.6); g.bezierCurveTo(3.2, 2.8, 3.3, 1.2, 2.8, 0.4); g.closePath(); g.fill(); g.fillStyle = ink('#d8cba6'); g.beginPath(); for (let i = 0; i < 10; i++) { const x = -2.2 + i * 0.44, y = 0.9 + Math.sin(i / 9 * 3) * 0.6; g.moveTo(x + 0.24, y); g.arc(x, y, 0.24, 0, 6.3); } g.fill(); g.fillStyle = ink(SEA.moss); D.ell(g, -1.4, 0.6, 0.9, 0.35); D.ell(g, 1.6, 0.55, 0.9, 0.35); g.fillStyle = ink(SEA.foam); for (let x = -2.9; x < 3.1; x += 0.6) D.ell(g, x, 0.15, 0.38, 0.28); }, { w: 7, h: 3.9, name: 'Bạch Long Vĩ' })),
};
