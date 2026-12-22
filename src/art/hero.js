// Lạc Long Quân: rối giấy 7 thẻ. Mũ lông chim, áo choàng vảy rồng, khố đỏ, giáo đồng. Cao ~3,6 đơn vị.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { cut, memo } from './cut.js';
import { createActor } from '../engine/stage.js';
const D = P2.draw2, leaf = P2.fillLeaf;
export const HC = { skin: '#e2a877', skinD: '#c98a5a', hair: '#2b2130', red: '#c43a2a', redD: '#8f2419', gold: '#e6b64a', goldD: '#a8742a', jade: '#2f8f83', jadeD: '#1f6a66', jadeL: '#6cc0a6', cream: '#f5e8cb', ink: '#2a1820', wood: '#7a4526' };
const small = { layer: { depth: 0.55 }, res: 110 };
const scales = (g, x0, y0, x1, y1, s, inks, wob = 0) => { let row = 0; for (let y = y1; y > y0; y -= s * 0.72, row++) { g.beginPath(); for (let x = x0 + (row % 2) * s / 2; x <= x1; x += s) { g.moveTo(x + s * 0.5, y); g.ellipse(x, y, s * 0.5, s * 0.56, 0, 0, 6.3); } g.fillStyle = inks[row % inks.length]; g.fill(); } };

const cape = memo(() => cut((g, ink) => {
  g.fillStyle = ink(HC.jadeD); D.poly(g, [[-0.42, 1.95], [0.42, 1.95], [0.86, 0.35], [0.6, 0.12], [0.36, 0.3], [0.12, 0.05], [-0.12, 0.28], [-0.4, 0.05], [-0.62, 0.3], [-0.9, 0.22]]);
  g.save(); g.beginPath(); g.moveTo(-0.38, 1.92); g.lineTo(0.38, 1.92); g.lineTo(0.76, 0.42); g.lineTo(-0.8, 0.36); g.closePath(); g.clip();
  scales(g, -0.9, 0.35, 0.95, 1.9, 0.3, [ink(HC.jade), ink(HC.jadeL, 'print')]); g.restore();
}, { w: 2, h: 2.05, name: 'áo choàng', ...small }));

const plume = memo(() => cut((g, ink) => {
  const n = 7; for (const [L, w, c, how] of [[1.5, 0.15, HC.cream, 'layer'], [1.5, 0.15, null, null]]) { if (!c) continue; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - 3) * 0.27, l = L - Math.abs(i - 3) * 0.13; g.fillStyle = ink(i % 2 ? HC.red : c, how); leaf(g, 0, 0.05, l, a, w); g.fillStyle = ink(i % 2 ? HC.gold : HC.jade, 'print'); leaf(g, Math.cos(a) * l * 0.62, 0.05 + Math.sin(a) * l * 0.62, l * 0.3, a, 0.2); g.strokeStyle = P2.rgba(HC.ink, 0.5); g.lineWidth = 0.025; g.beginPath(); g.moveTo(Math.cos(a) * 0.3, 0.05 + Math.sin(a) * 0.3); g.lineTo(Math.cos(a) * l * 0.9, 0.05 + Math.sin(a) * l * 0.9); g.stroke(); } }
  g.fillStyle = ink(HC.gold); D.ell(g, 0, 0.12, 0.3, 0.16);
}, { w: 3.4, h: 1.7, name: 'mũ lông chim', ...small }));

const leg = memo(() => cut((g, ink) => {
  g.fillStyle = ink(HC.skin); D.rect(g, -0.13, 0.1, 0.26, 0.8, 0.1); g.fillStyle = ink(HC.skinD); D.rect(g, -0.14, 0, 0.36, 0.2, 0.09);
  g.fillStyle = ink(HC.gold); D.rect(g, -0.16, 0.24, 0.32, 0.13, 0.04);
}, { w: 0.6, h: 0.95, name: 'chân', ...small }));

const body = memo(() => cut((g, ink) => {
  g.fillStyle = ink(HC.skin); D.rect(g, -0.42, 0.95, 0.84, 1.05, 0.24);                                       // thân
  g.fillStyle = ink(HC.skinD, 'print'); D.rect(g, -0.02, 1.15, 0.04, 0.5, 0.02);
  g.fillStyle = ink(HC.red); D.rect(g, -0.46, 0.68, 0.92, 0.42, 0.1);                                          // khố
  g.fillStyle = ink(HC.gold); D.rect(g, -0.48, 1.0, 0.96, 0.16, 0.05);                                         // đai đồng
  g.fillStyle = ink(HC.redD, 'print'); for (let i = 0; i < 7; i++) D.poly(g, [[-0.42 + i * 0.125, 1.02], [-0.36 + i * 0.125, 1.13], [-0.3 + i * 0.125, 1.02]]);
  g.fillStyle = ink(HC.red); D.poly(g, [[-0.2, 1.0], [0.2, 1.0], [0.24, 0.32], [0, 0.2], [-0.24, 0.32]]);      // vạt trước
  g.fillStyle = ink(HC.gold, 'print'); D.rect(g, -0.22, 0.42, 0.44, 0.07); D.ell(g, 0, 0.7, 0.1, 0.1); g.fillStyle = ink(HC.redD, 'print'); D.ell(g, 0, 0.7, 0.045, 0.045);
  g.fillStyle = ink(HC.jade); D.ell(g, -0.42, 1.86, 0.27, 0.2, 0.3); D.ell(g, 0.42, 1.86, 0.27, 0.2, -0.3);      // vảy rồng ở vai
  g.fillStyle = ink(HC.jadeL, 'print'); for (const s of [-1, 1]) for (const [a, b] of [[0.34, 1.9], [0.48, 1.88], [0.42, 1.8]]) D.ell(g, s * a, b, 0.055, 0.05);
  g.fillStyle = ink(HC.gold); D.ell(g, 0, 1.62, 0.2, 0.2);                                                       // hộ tâm hình mặt trời
  g.fillStyle = ink(HC.goldD, 'print'); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = i % 2 ? 0.07 : 0.16; (i ? g.lineTo : g.moveTo).call(g, Math.cos(a) * q, 1.62 + Math.sin(a) * q); } g.closePath(); g.fill();
}, { w: 1.6, h: 2.15, name: 'thân', ...small }));

const head = memo(() => cut((g, ink) => {
  g.fillStyle = ink(HC.hair); D.ell(g, 0, 0.62, 0.6, 0.6); D.rect(g, -0.58, 0.02, 0.26, 0.6, 0.1); D.rect(g, 0.32, 0.02, 0.26, 0.6, 0.1);
  g.fillStyle = ink(HC.skin); D.ell(g, 0.04, 0.5, 0.48, 0.46);
  g.fillStyle = ink(HC.hair); D.poly(g, [[-0.46, 0.66], [-0.5, 0.92], [0, 1.12], [0.52, 0.92], [0.5, 0.66], [0.26, 0.82], [0.06, 0.7], [-0.16, 0.82]]);
  g.fillStyle = ink(HC.red); D.poly(g, [[-0.58, 0.78], [-0.56, 0.96], [0, 1.06], [0.56, 0.96], [0.58, 0.78], [0, 0.88]]);
  g.fillStyle = ink(HC.gold); D.ell(g, 0.03, 0.96, 0.14, 0.14); g.fillStyle = ink(HC.red, 'print'); D.ell(g, 0.03, 0.96, 0.06, 0.06);
  g.fillStyle = ink(HC.ink, 'print'); D.ell(g, -0.1, 0.5, 0.055, 0.085); D.ell(g, 0.24, 0.5, 0.055, 0.085);
  D.poly(g, [[-0.22, 0.62], [-0.2, 0.68], [0.02, 0.64], [0.02, 0.6]]); D.poly(g, [[0.38, 0.62], [0.36, 0.68], [0.14, 0.64], [0.14, 0.6]]);
  g.fillStyle = ink('#fff4dc', 'print'); D.ell(g, -0.08, 0.53, 0.02, 0.025); D.ell(g, 0.26, 0.53, 0.02, 0.025);
  g.fillStyle = ink('#dc7a58', 'print'); D.ell(g, -0.24, 0.36, 0.08, 0.05); D.ell(g, 0.36, 0.36, 0.08, 0.05);
  g.fillStyle = ink('#8f3a26', 'print'); D.rect(g, 0.0, 0.25, 0.16, 0.04, 0.02);
  g.fillStyle = ink(HC.gold); D.ell(g, -0.5, 0.3, 0.09, 0.11); D.ell(g, 0.52, 0.3, 0.09, 0.11);
}, { w: 1.4, h: 1.3, name: 'đầu', ...small }));

/** Tay phải và giáo: khớp vai ở (0, 1.7), giáo chĩa chếch lên. */
const arm = memo(() => cut((g, ink) => {
  g.save(); g.translate(0.34, 1.12); g.rotate(-0.5);
  g.fillStyle = ink(HC.wood); D.rect(g, -0.055, -0.95, 0.11, 2.6, 0.04);
  g.fillStyle = ink(HC.red); D.poly(g, [[-0.05, 1.5], [0.05, 1.5], [0.2, 1.16], [0, 1.24], [-0.2, 1.16]]);
  g.fillStyle = ink(HC.gold); D.poly(g, [[0, 2.36], [0.2, 1.86], [0.09, 1.52], [-0.09, 1.52], [-0.2, 1.86]]);
  g.fillStyle = ink(HC.goldD, 'print'); D.rect(g, -0.022, 1.6, 0.044, 0.56, 0.02); g.restore();
  g.fillStyle = ink(HC.skin); D.poly(g, [[-0.13, 1.72], [0.13, 1.76], [0.46, 1.16], [0.24, 1.02]]); D.ell(g, 0, 1.72, 0.14, 0.14); D.ell(g, 0.36, 1.1, 0.15, 0.14);
  g.fillStyle = ink(HC.gold); D.poly(g, [[0.12, 1.38], [0.34, 1.48], [0.4, 1.37], [0.18, 1.26]]);
}, { w: 4, h: 3.9, name: 'tay cầm giáo', ...small }));
const armBack = memo(() => cut((g, ink) => {
  g.fillStyle = ink(HC.skinD); D.poly(g, [[-0.12, 0.72], [0.12, 0.72], [0.06, 0.12], [-0.18, 0.12]]); D.ell(g, 0, 0.72, 0.12, 0.12); D.ell(g, -0.06, 0.13, 0.13, 0.13);
  g.fillStyle = ink(HC.gold); D.rect(g, -0.17, 0.25, 0.26, 0.12, 0.03);
}, { w: 0.7, h: 0.9, name: 'tay trái', ...small }));
/** Khối sắt: lạnh (xám) và nung đỏ. */
const iron = memo((hot) => cut((g, ink) => {
  g.fillStyle = ink(hot ? '#e2421d' : '#55525c'); D.poly(g, [[-0.55, 0.12], [-0.4, 0.78], [0.05, 1.0], [0.5, 0.74], [0.58, 0.2], [0.2, 0], [-0.3, 0]]);
  g.fillStyle = ink(hot ? '#ff8a2a' : '#6f6c76'); D.poly(g, [[-0.34, 0.68], [0.05, 0.88], [0.3, 0.62], [-0.02, 0.42]]);
  g.fillStyle = ink(hot ? '#ffd66b' : '#8d8a92', 'print'); D.poly(g, [[-0.2, 0.66], [0.03, 0.78], [0.14, 0.64], [-0.02, 0.54]]); D.poly(g, [[-0.4, 0.22], [-0.33, 0.5], [-0.24, 0.3]]);
}, { w: 1.3, h: 1.05, name: 'khối sắt', ...small }));
export const ironHot = () => iron(true), ironCold = () => iron(false);

const log = memo(() => cut((g, ink) => { g.fillStyle = ink('#8c5327'); D.rect(g, -1.5, 0.05, 3, 0.62, 0.2); g.fillStyle = ink('#c4843f'); D.rect(g, -1.4, 0.3, 2.7, 0.3, 0.12); g.fillStyle = ink('#ecc98e'); D.ell(g, 1.4, 0.36, 0.2, 0.31); g.strokeStyle = '#8c5327'; g.lineWidth = 0.05; g.beginPath(); g.ellipse(1.4, 0.36, 0.1, 0.16, 0, 0, 6.3); g.stroke(); }, { w: 3.4, h: 0.8, name: 'khúc gỗ', ...small }));
const torchArt = memo(() => cut((g, ink) => { g.fillStyle = ink('#e2521f'); leaf(g, 0, 0.9, 1.35, Math.PI / 2, 0.36); leaf(g, -0.12, 0.9, 0.95, Math.PI / 2 + 0.4, 0.34); leaf(g, 0.12, 0.9, 0.95, Math.PI / 2 - 0.4, 0.34); g.fillStyle = ink('#ffd66b'); leaf(g, 0, 0.9, 0.85, Math.PI / 2, 0.32); g.fillStyle = ink(HC.wood); D.rect(g, -0.1, 0, 0.2, 1.1, 0.06); g.fillStyle = ink(HC.gold); D.rect(g, -0.19, 0.84, 0.38, 0.22, 0.05); }, { w: 1.6, h: 2.4, name: 'đuốc', ...small }));
export const logArt = log;
export function createHero(stage, at, carries = ['hot', 'cold']) {
  const A = createActor(stage, at);
  A.add('body', body(), { dz: 0.02, float: false, base: false });
  A.add('cape', cape(), { dy: 0.1, dz: -0.02 }); A.add('plume', plume(), { dx: 0.02, dy: 2.78, dz: -0.015 }); A.add('armBack', armBack(), { dx: -0.46, dy: 1.12, dz: -0.01, pivot: [0, 0.72] });
  A.add('legL', leg(), { dx: -0.2, dz: 0, pivot: [0, 0.85] }); A.add('legR', leg(), { dx: 0.2, dz: 0.005, pivot: [0, 0.85] });
  A.add('head', head(), { dx: 0.02, dy: 1.88, dz: 0.03, pivot: [0, 0.1] }); A.add('arm', arm(), { dx: 0.36, dy: 0.08, dz: 0.04, pivot: [0, 1.7] });
  const art = { hot: ironHot, cold: ironCold, log, torch: torchArt };
  for (const k of carries) A.add(k, art[k](), { dx: k === 'torch' ? -0.45 : 0.1, dy: k === 'torch' ? 2.6 : 3.3, dz: 0.05 }).hidden = true;
  let walked = 0, gait = 0, swing = 1, tt = 0;
  A.swing = () => { swing = 0; };
  /** Dáng đi theo quãng đường, vung giáo, bê sắt trên đầu, ngả người khi lướt. */
  A.animate = (dt, { dist = 0, carry = null, dash = 0, throwK = 0 } = {}) => {
    tt += dt; walked += dist; gait += ((dist > 1e-4 ? 1 : 0) - gait) * (1 - Math.exp(-dt * 12)); swing = Math.min(1, swing + dt / 0.26);
    const q = A.parts, s = Math.sin(walked * 2.6), b = Math.abs(Math.cos(walked * 2.6)) * 0.07 * gait;
    q.legL.rot = s * 0.55 * gait; q.legR.rot = -s * 0.55 * gait; const lean = -0.05 * gait - dash * 0.22;
    for (const k of ['body', 'cape', 'plume', 'head', 'arm', 'armBack']) q[k].oy = b; for (const k of carries) q[k].oy = b + throwK;
    q.body.rot = lean; q.head.rot = lean * 0.6 + Math.sin(tt * 1.7) * 0.012; q.head.ox = -lean * 1.9; q.plume.ox = -lean * 2.6; q.plume.rot = -s * 0.05 * gait + Math.sin(tt * 2.1) * 0.03 + dash * 0.3;
    q.cape.rot = 0.05 * gait + Math.sin(tt * 1.9) * 0.02 + dash * 0.5; q.cape.ox = -0.06 * gait; q.arm.ox = q.armBack.ox = -lean * 1.6;
    const u = swing; q.arm.rot = u < 1 ? (u < 0.25 ? 0.9 * u / 0.25 : 0.9 - 2.5 * Math.min(1, (u - 0.25) / 0.35) + (u > 0.6 ? 1.6 * (u - 0.6) / 0.4 : 0)) : lean + s * 0.1 * gait;
    q.armBack.rot = carry ? 2.75 : -s * 0.5 * gait; if (carry) { q.arm.rot = 0.35; } q.armBack.dy = carry ? 1.2 : 1.12;
    for (const k of carries) q[k].hidden = carry !== k;
  };
  A.animate(0); A.sync(); return A;
}
