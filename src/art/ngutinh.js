// Ngư tinh: đầu ghép 4 thẻ trượt (hàm trên nhấc lên, hàm dưới tụt xuống để lộ họng), 3 khúc thân, 1 cái đuôi quật.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { cut, memo } from './cut.js';
import { createActor } from '../engine/stage.js';
const D = P2.draw2, leaf = P2.fillLeaf, limb = P2.fillLimb;
const C = { skin: '#2c4c78', skinD: '#1d3357', skinL: '#4a7aa0', belly: '#ead9b4', bellyD: '#c9ac7c', fin: '#de5a3c', finD: '#a5321f', gold: '#f0bd45', tooth: '#fbf0d6', maw: '#5a1524', mawL: '#a83236', ink: '#1a1428' };
const scaleRows = (g, ink, x0, x1, y0, y1, s, cols, keep = () => true) => { let row = 0; for (let y = y1; y > y0; y -= s * 0.7, row++) { g.beginPath(); let any = false; for (let x = x0 + (row % 2) * s / 2; x <= x1; x += s) if (keep(x, y)) { any = true; g.moveTo(x + s * 0.48, y); g.ellipse(x, y, s * 0.48, s * 0.5, 0, 0, 6.3); } if (any) { g.fillStyle = ink(cols[row % cols.length]); g.fill(); } } };
const spine = (g, x, y, L, a, w, ink, c, cd) => { g.fillStyle = ink(c); leaf(g, x, y, L, a, w); g.strokeStyle = cd; g.lineWidth = 0.06; g.beginPath(); g.moveTo(x + Math.cos(a) * L * 0.2, y + Math.sin(a) * L * 0.2); g.lineTo(x + Math.cos(a) * L * 0.85, y + Math.sin(a) * L * 0.85); g.stroke(); };

const frill = memo(() => cut((g, ink) => {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const a = Math.PI / 2 - s * (0.55 + i * 0.36); spine(g, s * 1.2, 2.6, 4.5 - i * 0.32, a, 0.2, ink, i % 2 ? C.finD : C.fin, P2.rgba('#ffe0b0', 0.55)); }
  spine(g, 0, 3, 4.1, Math.PI / 2, 0.2, ink, C.fin, P2.rgba('#ffe0b0', 0.55)); spine(g, -0.7, 3, 3.9, Math.PI / 2 + 0.28, 0.2, ink, C.finD, P2.rgba('#ffe0b0', 0.5)); spine(g, 0.7, 3, 3.9, Math.PI / 2 - 0.28, 0.2, ink, C.finD, P2.rgba('#ffe0b0', 0.5));
  g.fillStyle = ink(C.skinD); D.ell(g, 0, 2.6, 2.6, 2.4);
}, { w: 12, h: 7.4, res: 46, name: 'vây đầu' }));
const maw = memo(() => cut((g, ink) => {
  g.fillStyle = ink(C.maw); D.rect(g, -2.5, 0, 5, 4.6, 1.2); g.fillStyle = ink('#3a0c18'); D.ell(g, 0, 2.5, 1.7, 1.6);
  g.fillStyle = ink('#240610', 'print'); D.ell(g, 0, 2.7, 1.0, 1.0);
  g.fillStyle = ink(C.mawL); D.ell(g, 0, 0.75, 1.5, 0.75); g.fillStyle = ink('#d0564e', 'print'); D.rect(g, -0.06, 0.3, 0.12, 0.95, 0.05);
}, { w: 5.4, h: 4.7, res: 46, name: 'họng' }));
const upper = memo(() => cut((g, ink) => {
  g.fillStyle = ink(C.tooth); for (let i = 0; i < 8; i++) { const x = -2.45 + i * 0.7, h = i === 1 || i === 6 ? 1.05 : 0.7; D.poly(g, [[x - 0.32, 1.25], [x + 0.32, 1.25], [x + 0.02, 1.1 - h]]); }
  g.fillStyle = ink(C.skin); g.beginPath(); g.moveTo(-3.2, 1.0); g.bezierCurveTo(-3.7, 2.8, -2.6, 4.5, 0, 4.6); g.bezierCurveTo(2.6, 4.5, 3.7, 2.8, 3.2, 1.0); g.bezierCurveTo(1.8, 0.75, -1.8, 0.75, -3.2, 1.0); g.closePath(); g.fill();
  scaleRows(g, ink, -2.4, 2.4, 2.9, 4.3, 0.62, [C.skinL, C.skin], (x, y) => (x / 2.4) ** 2 + ((y - 2.6) / 1.75) ** 2 < 1 && Math.abs(x) < 1.5 + (4.2 - y) * 0.2);
  g.fillStyle = ink(C.skinD); D.ell(g, 0, 1.75, 1.9, 0.75); g.fillStyle = ink(C.skinL); D.ell(g, 0, 2.0, 1.45, 0.42);                               // mõm
  g.fillStyle = ink(C.ink, 'print'); D.ell(g, -0.5, 1.95, 0.2, 0.13, 0.4); D.ell(g, 0.5, 1.95, 0.2, 0.13, -0.4);
  g.fillStyle = ink(C.belly); D.poly(g, [[-3.1, 1.05], [-1.5, 0.86], [0, 0.82], [1.5, 0.86], [3.1, 1.05], [3.05, 1.35], [0, 1.18], [-3.05, 1.35]]);
  for (const s of [-1, 1]) {                                                                                                                     // mắt vàng, mí đỏ
    g.fillStyle = ink(C.skinD); D.ell(g, s * 2.05, 2.75, 0.95, 0.85); g.fillStyle = ink(C.gold); D.ell(g, s * 2.05, 2.7, 0.68, 0.62);
    g.fillStyle = ink('#fff0b8', 'print'); D.ell(g, s * 2.05, 2.72, 0.44, 0.42); g.fillStyle = ink(C.ink, 'print'); D.ell(g, s * 1.95, 2.68, 0.15, 0.42); g.fillStyle = ink('#fffaf0', 'print'); D.ell(g, s * 2.0 - 0.1, 2.92, 0.09, 0.09);
    g.fillStyle = ink(C.finD); D.poly(g, [[s * 1.0, 2.95], [s * 1.2, 3.35], [s * 3.0, 3.85], [s * 2.95, 3.4]]);
    g.fillStyle = ink(C.bellyD); limb(g, s * 1.5, 4.0, s * 2.0, 4.9, s * 3.0, 5.3, 0.55, 0.16);                                                      // sừng
    g.fillStyle = ink(C.fin); limb(g, s * 1.5, 1.6, s * 3.6, 1.7, s * 4.5, 0.75, 0.2, 0.07);                                                          // râu
  }
}, { w: 9.6, h: 5.6, res: 50, name: 'hàm trên' }));
const lower = memo(() => cut((g, ink) => {
  g.fillStyle = ink(C.tooth); for (let i = 0; i < 7; i++) { const x = -2.1 + i * 0.7; D.poly(g, [[x - 0.28, 1.35], [x + 0.28, 1.35], [x, i === 0 || i === 6 ? 2.35 : 1.95]]); }
  g.fillStyle = ink(C.skin); g.beginPath(); g.moveTo(-3.0, 1.75); g.bezierCurveTo(-2.9, 0.4, -1.8, 0, 0, 0); g.bezierCurveTo(1.8, 0, 2.9, 0.4, 3.0, 1.75); g.bezierCurveTo(1.6, 1.25, -1.6, 1.25, -3.0, 1.75); g.closePath(); g.fill();
  g.fillStyle = ink(C.belly); g.beginPath(); g.moveTo(-2.1, 1.15); g.bezierCurveTo(-1.6, 0.25, 1.6, 0.25, 2.1, 1.15); g.bezierCurveTo(1.1, 0.95, -1.1, 0.95, -2.1, 1.15); g.closePath(); g.fill();
  g.strokeStyle = C.bellyD; g.lineWidth = 0.08; for (const x of [-1.2, -0.6, 0, 0.6, 1.2]) { g.beginPath(); g.moveTo(x, 0.95); g.lineTo(x * 0.9, 0.5); g.stroke(); }
}, { w: 6.4, h: 2.5, res: 50, name: 'hàm dưới' }));
export const coil = memo((w, h, th) => cut((g, ink) => {
  const arch = (a, b) => { g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, Math.PI); g.ellipse(0, 0, a - th, Math.max(0.2, b - th), 0, Math.PI, 0, true); g.closePath(); };
  const R = w / 2; for (let i = 1; i < 8; i++) { const a = i / 8 * Math.PI, x = Math.cos(a) * (R - 0.15), y = Math.sin(a) * (h - 0.15), n = Math.atan2(Math.sin(a) / h, Math.cos(a) / R); g.fillStyle = ink(i % 2 ? C.fin : C.finD); leaf(g, x - Math.cos(n) * 0.35, y - Math.sin(n) * 0.35, 1.55, n, 0.4); }
  g.fillStyle = ink(C.skin); arch(R, h); g.fill();
  g.save(); arch(R - 0.1, h - 0.1); g.clip(); for (let k = 0; k < 2; k++) { g.beginPath(); for (let i = 0; i < 18; i++) { const a = (i + k / 2) / 17 * Math.PI, q = 0.32 + k * 0.4; const x = Math.cos(a) * (R - q), y = Math.sin(a) * (h - q); g.moveTo(x + 0.27, y); g.arc(x, y, 0.27, 0, 6.3); } g.fillStyle = ink(k ? C.skinD : C.skinL); g.fill(); } g.restore();
  g.fillStyle = ink(C.belly); g.beginPath(); g.ellipse(0, 0, R - th + 0.42, h - th + 0.42, 0, 0, Math.PI); g.ellipse(0, 0, R - th + 0.02, Math.max(0.2, h - th + 0.02), 0, Math.PI, 0, true); g.closePath(); g.fill();
}, { w: w + 2.4, h: h + 1.4, res: 46, name: 'khúc thân' }));
const tail = memo(() => cut((g, ink) => {
  for (const [a, L] of [[-0.75, 3.1], [0.75, 3.1], [-0.4, 3.5], [0.4, 3.5], [0, 3.2]]) spine(g, 0, 5.4, L, Math.PI / 2 + a, 0.2, ink, Math.abs(a) > 0.6 ? C.finD : C.fin, P2.rgba('#ffe0b0', 0.55));
  g.fillStyle = ink(C.skin); D.poly(g, [[-1.25, 0], [1.25, 0], [1.05, 2.6], [0.62, 5.6], [0, 6.2], [-0.62, 5.6], [-1.05, 2.6]]);
  scaleRows(g, ink, -1.0, 1.0, 0.3, 5.5, 0.56, [C.skinL, C.skinD], (x, y) => Math.abs(x) < 0.95 - y * 0.095);
  g.fillStyle = ink(C.belly); D.poly(g, [[-0.36, 0], [0.36, 0], [0.2, 4.6], [0, 5.3], [-0.2, 4.6]]); g.fillStyle = ink(C.bellyD, 'print'); for (let y = 0.4; y < 4.8; y += 0.5) D.rect(g, -0.32 + y * 0.03, y, 0.64 - y * 0.06, 0.09);
}, { w: 6, h: 9.1, res: 46, name: 'đuôi' }));

export function createNguTinh(stage, at) {
  const H = createActor(stage, at);
  H.add('upper', upper(), { dy: 1.0, dz: 0.03, manual: true, pivot: [0, 1] }); H.add('frill', frill(), { dy: 0.2, dz: -0.03, pivot: [0, 2] }); H.add('maw', maw(), { dy: 0.5, dz: 0 }); H.add('lower', lower(), { dz: 0.05 });
  H.open = 0; H.openTo = 0; H.home = at.x; H.calm = 1;
  const coils = [[-11.5, -7.5, 6.4, 3.4], [10.5, -8.5, 7, 3.9], [-4.5, -12, 6.4, 3.6]].map(([x, z, w, h]) => { const p = stage.piece(...coil(w, h, 1.5), { x, z, manual: true, bob: 0.18 }); return p; });
  const tails = [0, 1].map(() => { const p = stage.piece(...tail(), { x: 0, z: 0.55, y: 0.9, manual: true, over: true, sharp: true, float: true }); p.visible = false; p.twoSided = true; return p; });
  let tt = 0;
  H.animate = (dt) => {
    tt += dt; H.open += (H.openTo - H.open) * (1 - Math.exp(-dt * 9)); const q = H.parts, o = H.open, b = Math.sin(tt * 1.5) * 0.12 * H.calm;
    q.upper.oy = o * 2.15 + b; q.upper.rot = Math.sin(tt * 0.9) * 0.025 * H.calm; q.lower.oy = -0.35 * o + b * 0.4; q.maw.oy = o * 0.5 + b * 0.5; q.maw.hidden = o < 0.04; q.frill.oy = o * 1.1 + b * 0.8; q.frill.rot = Math.sin(tt * 1.1 + 1) * 0.035;
    H.sync();
  };
  H.coils = coils; H.tails = tails; H.animate(0); return H;
}
