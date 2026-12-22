// Vật trên cạn dùng chung: người dân, nhà sàn, cây cối, đồ nghề, cột mốc sang trang. Hoa văn theo tinh thần Đông Sơn.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { cut, memo } from './cut.js';
const D = P2.draw2, leaf = P2.fillLeaf, limb = P2.fillLimb;
export const L = { ink: '#2a1820', wood: '#a8703a', woodD: '#74451f', woodL: '#d29a58', thatch: '#d8a94e', thatchD: '#a97a2e', red: '#b53a28', cream: '#f3e4c0', gold: '#dba63f', goldD: '#8f6326', skin: '#dda271', skinD: '#c08552', rock: '#a9a48c', rockD: '#77775f' };
const teeth = (g, x0, x1, y, h) => { const s = h * 1.1; for (let a = x0; a < x1 - s * 0.4; a += s) D.poly(g, [[a, y], [a + s, y], [a + s / 2, y + h]]); };
const washGround = (cols, extra) => (stage) => stage.printGround((o) => { o.washes(cols); extra?.(o); });

// ---- nền ------------------------------------------------------------------------------------------------------------
/** Bãi cát: biển ở trên, mép nước xé giấy, cát có vỏ ốc và vết chân. */
export const printBeach = washGround(['#e8c98a', '#dcb673', '#f0d9a4', '#d3a765'], ({ x, X, Z, GQ, GX0, GX1, GZ0, rnd, torn }) => {
  const edge = (o, a = 0.7, f = 0.3) => { const p = []; for (let q = GX0; q <= GX1; q += 0.7) p.push([q, o + Math.sin(q * f) * a + Math.sin(q * 0.83) * 0.3]); return [...p, [GX1, GZ0 - 2], [GX0, GZ0 - 2]]; };
  torn(edge(-5.0), '#cfae78', '#dcc08c', 0.2); torn(edge(-5.7), '#a6cfc4', '#f6ecd2', 0.42); torn(edge(-7.2, 0.8, 0.36), '#74b1b6', '#f3ead0', 0.18); torn(edge(-10, 0.7, 0.27), '#5794a6', '#d8e4d4', 0.14); torn(edge(-14, 0.7, 0.33), '#437c95', '#b8d2cc', 0.12);
  x.lineCap = 'round'; for (let i = 0; i < 260; i++) { const a = GX0 + rnd() * (GX1 - GX0), b = -4 + rnd() * 24; x.strokeStyle = P2.rgba(i % 3 ? '#b98a4c' : '#fbeccb', 0.5); x.lineWidth = 0.07 * GQ; x.beginPath(); x.moveTo(X(a), Z(b)); x.quadraticCurveTo(X(a + 0.7), Z(b - 0.18), X(a + 1.4), Z(b)); x.stroke(); }
  for (let i = 0; i < 90; i++) { const a = X(GX0 + rnd() * (GX1 - GX0)), b = Z(-3.5 + rnd() * 23), q = (0.12 + rnd() * 0.13) * GQ; x.fillStyle = ['#f8ecd0', '#c8553a', '#8a9a92'][i % 3]; x.beginPath(); x.ellipse(a, b, q, q * 0.8, 0, 0, 7); x.fill(); }
});

// ---- người ----------------------------------------------------------------------------------------------------------
/** Một người dân trên một thẻ giấy. o: { c áo, t khăn/mũ: 'non'|'khan'|'long'|'bui', h tỉ lệ, r râu, s hoa văn } */
export const person = memo((c = '#b06a3a', t = 'khan', h = 1, r = false, s = '#f3e4c0') => cut((g, ink) => {
  g.save(); g.scale(h, h); g.fillStyle = ink(L.skinD); D.rect(g, -0.32, 0, 0.26, 0.5, 0.08); D.rect(g, 0.08, 0, 0.26, 0.5, 0.08);
  g.fillStyle = ink(P2.shade(c, -0.2)); D.poly(g, [[-0.6, 1.5], [-0.34, 1.62], [-0.52, 0.9], [-0.86, 0.95]]); D.poly(g, [[0.6, 1.5], [0.34, 1.62], [0.52, 0.9], [0.86, 0.95]]);
  g.fillStyle = ink(L.skin); D.ell(g, -0.7, 0.86, 0.14, 0.14); D.ell(g, 0.7, 0.86, 0.14, 0.14);
  g.fillStyle = ink(c); D.poly(g, [[-0.4, 1.68], [0.4, 1.68], [0.62, 0.34], [-0.62, 0.34]]);
  g.fillStyle = ink(s, 'print'); D.rect(g, -0.62, 0.42, 1.24, 0.2); g.fillStyle = ink(L.red, 'print'); teeth(g, -0.56, 0.58, 0.44, 0.15); g.fillStyle = ink(s, 'print'); D.poly(g, [[-0.16, 1.68], [0.16, 1.68], [0, 1.3]]); D.rect(g, -0.5, 1.02, 1, 0.1);
  if (t === 'long') { g.fillStyle = ink(L.ink); D.ell(g, 0, 2.12, 0.56, 0.58); D.rect(g, -0.56, 1.3, 0.26, 0.9, 0.1); D.rect(g, 0.3, 1.3, 0.26, 0.9, 0.1); }
  else { g.fillStyle = ink(L.ink); D.ell(g, 0, 2.18, 0.5, 0.5); }
  g.fillStyle = ink(L.skin); D.ell(g, 0, 2.06, 0.42, 0.42);
  g.fillStyle = ink(L.ink, 'print'); D.ell(g, -0.13, 2.06, 0.045, 0.07); D.ell(g, 0.17, 2.06, 0.045, 0.07); g.fillStyle = ink('#d9704c', 'print'); D.ell(g, -0.26, 1.93, 0.07, 0.045); D.ell(g, 0.29, 1.93, 0.07, 0.045); g.fillStyle = ink('#8f3a26', 'print'); D.rect(g, -0.05, 1.84, 0.14, 0.035, 0.01);
  if (r) { g.fillStyle = ink('#eee2c8'); D.poly(g, [[-0.26, 1.88], [0.3, 1.88], [0.02, 1.4]]); g.fillStyle = ink('#8f3a26', 'print'); D.rect(g, -0.05, 1.82, 0.14, 0.035); }
  if (t === 'non') { g.fillStyle = ink(L.thatch); D.poly(g, [[-0.95, 2.2], [0, 2.98], [0.95, 2.2], [0, 2.32]]); g.strokeStyle = L.thatchD; g.lineWidth = 0.035; for (const k of [0.33, 0.66]) { g.beginPath(); g.moveTo(-0.95 * k, 2.98 - 0.78 * k); g.lineTo(0.95 * k, 2.98 - 0.78 * k); g.stroke(); } }
  else if (t === 'khan') { g.fillStyle = ink(P2.shade(c, -0.25)); D.poly(g, [[-0.5, 2.2], [-0.42, 2.56], [0, 2.7], [0.42, 2.56], [0.5, 2.2], [0, 2.34]]); }
  else if (t === 'bui') { g.fillStyle = ink(r ? '#eee2c8' : L.ink); D.ell(g, 0, 2.72, 0.22, 0.2); D.poly(g, [[-0.42, 2.26], [0, 2.7], [0.42, 2.26], [0, 2.42]]); }
  else { g.fillStyle = ink(L.ink); D.poly(g, [[-0.44, 2.14], [-0.3, 2.6], [0.3, 2.6], [0.44, 2.14], [0.05, 2.36]]); g.fillStyle = ink(L.red, 'print'); D.rect(g, -0.46, 2.36, 0.92, 0.08); }
  g.restore();
}, { w: 2.2 * h, h: 3.1 * h, res: 100, name: 'người dân' }));

// ---- đồ vật ---------------------------------------------------------------------------------------------------------
/** Cột mốc chim Lạc chỉ sang trang. */
export const milestone = memo(() => cut((g, ink) => {
  g.fillStyle = ink(L.woodD); D.rect(g, -0.14, 0, 0.28, 2.6, 0.06); g.fillStyle = ink(L.woodL); D.poly(g, [[-1.2, 1.5], [0.9, 1.5], [1.6, 2.05], [0.9, 2.6], [-1.2, 2.6]]); g.fillStyle = ink(L.red, 'print'); D.poly(g, [[-0.7, 1.9], [0.45, 1.9], [0.45, 1.68], [1.05, 2.05], [0.45, 2.42], [0.45, 2.2], [-0.7, 2.2]]);
  g.fillStyle = ink(L.cream); D.ell(g, -0.1, 3.0, 0.5, 0.22, 0.15); leaf(g, -0.1, 3.0, 1.1, 2.4, 0.24); D.ell(g, 0.45, 3.2, 0.2, 0.17); g.fillStyle = ink(L.gold); D.poly(g, [[0.58, 3.28], [0.58, 3.12], [1.15, 3.12]]); D.rect(g, -0.05, 2.5, 0.08, 0.35); g.fillStyle = ink(L.ink, 'print'); D.ell(g, 0.47, 3.23, 0.045, 0.045);
}, { w: 3.4, h: 4.1, name: 'cột mốc' }));
/** Nhà sàn mái cong hình thuyền. broken: mái thủng, cột gãy. */
export const house = memo((w = 6, h = 5, broken = false, roof = L.thatch, wall = '#b98048') => cut((g, ink) => {
  const f = h * 0.24, e = h * 0.52; g.fillStyle = ink(L.woodD); for (const x of [-0.36, -0.12, 0.12, 0.36]) D.rect(g, x * w - 0.13, 0, 0.26, e, 0.05); if (broken) D.poly(g, [[-0.5 * w, 0], [-0.44 * w, 0], [-0.26 * w, f * 1.2], [-0.3 * w, f * 1.3]]);
  g.fillStyle = ink(L.woodL); D.rect(g, -0.42 * w, f - 0.15, 0.84 * w, 0.3, 0.08); g.fillStyle = ink(wall); D.poly(g, [[-0.36 * w, f], [0.36 * w, f], [0.38 * w, e + 0.2], [-0.38 * w, e + 0.2]]);
  g.fillStyle = ink(P2.shade(wall, -0.18), 'print'); for (let x = -0.33 * w; x < 0.34 * w; x += 0.3) D.rect(g, x, f + 0.1, 0.05, e - f); g.fillStyle = ink('#4a2a1c'); D.rect(g, -0.08 * w, f, 0.16 * w, e - f, 0.05); g.fillStyle = ink(L.cream, 'print'); D.rect(g, -0.36 * w, e - 0.24, 0.72 * w, 0.18); g.fillStyle = ink(L.red, 'print'); teeth(g, -0.35 * w, 0.35 * w, e - 0.23, 0.14);
  g.fillStyle = ink(roof); g.beginPath(); g.moveTo(-0.47 * w, e); g.lineTo(0.47 * w, e); g.quadraticCurveTo(0.47 * w, h * 0.8, 0.6 * w, h); if (broken) { g.lineTo(0.3 * w, h * 0.84); g.lineTo(0.22 * w, h * 0.62); g.lineTo(0.1 * w, h * 0.74); g.lineTo(0.02 * w, h * 0.58); g.lineTo(-0.1 * w, h * 0.8); } g.quadraticCurveTo(0, h * 0.72, -0.6 * w, h); g.quadraticCurveTo(-0.47 * w, h * 0.8, -0.47 * w, e); g.closePath(); g.fill();
  g.strokeStyle = P2.rgba(L.thatchD, 0.75); g.lineWidth = 0.05; for (let i = 0; i < 24; i++) { const x = (-0.44 + i * 0.0383) * w, y = e + 0.1 + (i % 3) * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x * 1.03, y + h * 0.12); g.stroke(); }
  g.fillStyle = ink(L.red); for (const s of [-1, 1]) leaf(g, s * 0.585 * w, h * 0.94, 0.75, Math.PI / 2 + s * 0.7, 0.24);
}, { w: w * 1.3 + 1, h: h * 1.16, res: 44, name: 'nhà sàn' }));
export const palm = memo((h = 5, a = 0.5, c = '#5f8a4c') => cut((g, ink) => {
  g.fillStyle = ink('#8a5a30'); limb(g, 0, 0, a * 0.3, h * 0.5, a, h * 0.82, 0.5, 0.3); g.strokeStyle = P2.rgba('#4d2f18', 0.6); g.lineWidth = 0.06; for (let i = 1; i < 9; i++) { const y = h * 0.085 * i; g.beginPath(); g.moveTo(a * (y / h) ** 1.4 - 0.2, y); g.lineTo(a * (y / h) ** 1.4 + 0.22, y + 0.05); g.stroke(); }
  for (let i = 0; i < 9; i++) { g.fillStyle = ink(i % 2 ? c : P2.shade(c, -0.2)); leaf(g, a, h * 0.8, h * 0.42, -0.35 + i * 0.48, 0.15); } g.fillStyle = ink('#b5762f'); D.ell(g, a - 0.18, h * 0.77, 0.2, 0.22); D.ell(g, a + 0.2, h * 0.75, 0.2, 0.22);
}, { w: h * 1.1 + 2, h: h * 1.28, res: 44, name: 'cây cọ' }));
/** Giàn phơi lưới. */
export const netRack = memo(() => cut((g, ink) => {
  g.fillStyle = ink(L.woodD); for (const x of [-2, 2]) D.rect(g, x - 0.1, 0, 0.2, 2.7, 0.05); D.rect(g, -2.2, 2.35, 4.4, 0.18, 0.05); g.fillStyle = ink('#5b8f93'); D.poly(g, [[-1.8, 2.4], [1.8, 2.4], [1.5, 0.7], [0.6, 1.05], [-0.4, 0.55], [-1.5, 0.95]]);
  g.strokeStyle = P2.rgba(L.cream, 0.7); g.lineWidth = 0.035; g.save(); g.beginPath(); g.moveTo(-1.8, 2.4); g.lineTo(1.8, 2.4); g.lineTo(1.5, 0.7); g.lineTo(-1.5, 0.7); g.clip(); g.beginPath(); for (let i = -14; i < 16; i++) { g.moveTo(i * 0.3, 0.4); g.lineTo(i * 0.3 + 2, 2.4); g.moveTo(i * 0.3, 0.4); g.lineTo(i * 0.3 - 2, 2.4); } g.stroke(); g.restore(); g.fillStyle = ink(L.red); for (const x of [-1.3, -0.4, 0.5, 1.3]) D.ell(g, x, 2.4, 0.16, 0.16);
}, { w: 4.8, h: 2.8, name: 'giàn lưới' }));
export const tuft = memo((seed = 1, c = '#7f9a4c', n = 7, h = 1.3) => { const r0 = P2.rng(seed); r0(); return cut((g, ink) => { const r = P2.rng(seed); g.fillStyle = ink(P2.shade(c, -0.2)); D.ell(g, 0, 0.1, 0.7, 0.24); for (let i = 0; i < n; i++) { g.fillStyle = ink(i % 2 ? c : P2.shade(c, 0.12)); leaf(g, (i - n / 2) * 0.16, 0, h * (0.65 + r() * 0.35), Math.PI / 2 - (i - (n - 1) / 2) * 0.24, 0.15); } }, { w: h * 2.4, h: h * 1.1, name: 'bụi cỏ' }); });
export const boulder = memo((seed = 1, w = 3, h = 1.8, c = L.rock) => cut((g, ink) => { const r = P2.rng(seed); for (const [x, q, k] of [[-0.22, 0.32, 0.7], [0.2, 0.34, 0.8], [0, 0.3, 1]]) { g.fillStyle = ink(P2.shade(c, (r() - 0.5) * 0.24)); D.poly(g, [[(x - q) * w, 0], [(x - q * 0.8) * w, h * k * 0.62], [(x - q * 0.2) * w, h * k], [(x + q * 0.5) * w, h * k * 0.86], [(x + q) * w, 0]]); } g.strokeStyle = P2.rgba('#3c2a24', 0.35); g.lineWidth = 0.05; for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * w * 0.6, y = r() * h * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.3, y + h * 0.2); g.stroke(); } }, { w: w * 1.2, h: h * 1.05, name: 'tảng đá' }));
export const crab = memo(() => cut((g, ink) => { g.strokeStyle = ink('#a5321f'); g.lineWidth = 0.13; for (const s of [-1, 1]) for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(s * 0.5, 0.45); g.lineTo(s * (0.95 + k * 0.1), 0.55 - k * 0.12); g.lineTo(s * (1.1 + k * 0.06), 0.02); g.stroke(); } g.fillStyle = ink('#d8502f'); for (const s of [-1, 1]) { limb(g, s * 0.6, 0.6, s * 1.1, 0.7, s * 1.05, 1.15, 0.2, 0.17); D.ell(g, s * 1.05, 1.32, 0.3, 0.24, s * 0.5); } g.fillStyle = ink('#e0693f'); D.ell(g, 0, 0.55, 0.85, 0.45); g.fillStyle = ink('#f0b06a', 'print'); teeth(g, -0.5, 0.5, 0.45, 0.16); g.fillStyle = ink(L.cream); for (const s of [-0.22, 0.22]) D.ell(g, s, 1.0, 0.16, 0.18); g.fillStyle = ink(L.ink, 'print'); for (const s of [-0.18, 0.18]) D.ell(g, s, 0.98, 0.07, 0.09); }, { w: 3, h: 1.7, name: 'cua' }));
/** Quặng sắt và than để nhặt. */
export const ore = memo((coal) => cut((g, ink) => { const c = coal ? '#302a34' : '#8a5a4a'; g.fillStyle = ink(c); D.poly(g, [[-0.62, 0], [-0.7, 0.5], [-0.3, 0.95], [0.25, 0.9], [0.66, 0.5], [0.6, 0]]); g.fillStyle = ink(coal ? '#4a434f' : '#b06a4a'); D.poly(g, [[-0.35, 0.8], [0.18, 0.82], [0.36, 0.5], [-0.12, 0.42]]); g.fillStyle = ink(coal ? '#8d8a98' : '#f0c26a', 'print'); for (const [x, y] of [[-0.4, 0.4], [0.1, 0.66], [0.42, 0.28], [-0.05, 0.2]]) D.ell(g, x, y, 0.08, 0.06); }, { w: 1.6, h: 1, name: 'quặng' }));
export const anvil = memo(() => cut((g, ink) => { g.fillStyle = ink(L.woodD); D.rect(g, -0.8, 0, 1.6, 0.75, 0.12); g.fillStyle = ink(L.wood, 'print'); D.ell(g, 0, 0.6, 0.7, 0.1); g.fillStyle = ink('#6a6670'); D.poly(g, [[-0.5, 0.7], [0.5, 0.7], [0.36, 1.05], [1.0, 1.3], [1.0, 1.55], [-1.3, 1.55], [-0.9, 1.25], [-0.36, 1.05]]); g.fillStyle = ink('#8d8a92', 'print'); D.rect(g, -1.15, 1.42, 2.1, 0.09); }, { w: 2.8, h: 1.7, name: 'đe' }));
export const forge = memo(() => cut((g, ink) => { g.fillStyle = ink('#8a5a44'); D.poly(g, [[-1.8, 0], [1.8, 0], [1.35, 2.6], [0.75, 3.7], [-0.75, 3.7], [-1.35, 2.6]]); g.fillStyle = ink('#a8714f', 'print'); for (let y = 0.3; y < 3.4; y += 0.55) for (let x = -1.3 + (y * 10 % 2) * 0.2; x < 1.3; x += 0.75) D.rect(g, x, y, 0.55, 0.3, 0.08); g.fillStyle = ink('#3a1c18'); g.beginPath(); g.moveTo(-0.85, 0.3); g.lineTo(-0.85, 1.2); g.quadraticCurveTo(0, 2.3, 0.85, 1.2); g.lineTo(0.85, 0.3); g.closePath(); g.fill(); g.fillStyle = ink('#e2521f'); for (const [x, h, a] of [[-0.35, 1.0, 0.15], [0.35, 1.05, -0.15], [0, 1.35, 0]]) leaf(g, x, 0.3, h, Math.PI / 2 + a, 0.34); g.fillStyle = ink('#ffd66b'); leaf(g, 0, 0.3, 0.85, Math.PI / 2, 0.34); g.fillStyle = ink(L.gold); D.rect(g, -0.95, 3.55, 1.9, 0.26, 0.08); }, { w: 4, h: 4, name: 'lò rèn' }));
export const logPile = memo(() => cut((g, ink) => { for (const [x, y] of [[-0.9, 0.42], [0, 0.42], [0.9, 0.42], [-0.45, 1.15], [0.45, 1.15], [0, 1.88]]) { g.fillStyle = ink(L.woodD); D.ell(g, x, y, 0.46, 0.44); g.fillStyle = ink('#ecc98e', 'print'); D.ell(g, x, y, 0.33, 0.31); g.strokeStyle = L.woodD; g.lineWidth = 0.05; g.beginPath(); g.arc(x, y, 0.18, 0, 7); g.stroke(); } }, { w: 3, h: 2.4, name: 'đống gỗ' }));
/** Khung thuyền đang đóng: 1 sống thuyền, 2 sườn, 3 ván + đầu chim. */
export const boatPart = memo((n) => cut((g, ink) => {
  if (n === 1) { g.fillStyle = ink(L.woodD); D.poly(g, [[-4.6, 0.5], [4.6, 0.5], [5.4, 1.5], [5.0, 1.7], [4.0, 0.95], [-4.0, 0.95], [-5.0, 1.7], [-5.4, 1.5]]); for (const x of [-3, 0, 3]) D.poly(g, [[x - 0.5, 0], [x + 0.5, 0], [x + 0.15, 0.7], [x - 0.15, 0.7]]); }
  else if (n === 2) { for (const s of [-3.6, -2.4, -1.2, 0, 1.2, 2.4, 3.6]) { g.fillStyle = ink(L.woodL); limb(g, s, 0.4, s * 1.06, 1.4, s * 1.1, 2.5, 0.3, 0.2); } g.fillStyle = ink(L.wood); D.rect(g, -4.3, 1.3, 8.6, 0.22, 0.05); }
  else { for (const s of [-1, 1]) { g.fillStyle = ink(L.woodD); limb(g, s * 4, 1, s * 6, 1.1, s * 6.2, 3.4, 1.2, 0.5); g.fillStyle = ink(L.wood); D.ell(g, s * 6.1, 3.5, 0.5, 0.44); g.fillStyle = ink(L.gold); D.poly(g, [[s * 6.4, 3.7], [s * 6.4, 3.3], [s * 7.4, 3.25]]); g.fillStyle = ink(L.red); for (const a of [1.3, 1.65, 2]) leaf(g, s * 6.0, 3.7, 1.1, s > 0 ? Math.PI - a + 0.55 : a - 0.55, 0.2); g.fillStyle = ink(L.cream, 'print'); D.ell(g, s * 6.2, 3.55, 0.15, 0.15); g.fillStyle = ink(L.ink, 'print'); D.ell(g, s * 6.22, 3.55, 0.07, 0.07); }
    g.fillStyle = ink(L.wood); D.poly(g, [[-4.2, 0.3], [4.2, 0.3], [5.2, 2.1], [-5.2, 2.1]]); g.fillStyle = ink(L.woodL); D.rect(g, -5.1, 1.75, 10.2, 0.35, 0.08); g.fillStyle = ink(L.cream, 'print'); D.rect(g, -4.5, 1.05, 9, 0.42); g.fillStyle = ink(L.red, 'print'); teeth(g, -4.4, 4.4, 1.08, 0.34); }
}, { w: 15, h: 5, res: 40, name: 'thuyền đang đóng' }));
