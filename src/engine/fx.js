// Hiệu ứng bằng giấy và mực: vụn giấy, vệt chém, mực báo đòn in thẳng lên mặt sàn. Mọi thứ đi qua phép chiếu của trang.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
export function createFx(stage) {
  const { proj } = stage, bits = [], arcs = [], marks = [], r = P2.rng(77);
  const F = { marks,
    /** Vụn giấy tung ra rồi rơi. */
    burst(x, y, z, cols, { n = 14, v = 7, up = 7, size = 0.26, life = 0.9 } = {}) {
      for (let i = 0; i < n && bits.length < 260; i++) { const a = r() * 6.283, s = v * (0.35 + r() * 0.65); bits.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s * 0.7, vy: up * (0.4 + r() * 0.8), c: cols[Math.floor(r() * cols.length)], s: size * (0.6 + r() * 0.8), a: r() * 6, w: (r() - 0.5) * 16, t: 0, life: life * (0.7 + r() * 0.6), fl: r() * 6 }); }
    },
    slash(x, y, z, face, col = '#fff3d6') { arcs.push({ x, y, z, face, col, t: 0 }); },
    /** Mực đỏ báo đòn trên mặt phẳng cao y: hình chữ nhật (w, d) hoặc tròn (r). Trả về đối tượng; done = true để xoá. */
    mark(o) { const m = { t: 0, y: 0, dur: 1, done: false, seed: Math.floor(r() * 1e6), ...o }; marks.push(m); return m; },
    clear() { bits.length = arcs.length = marks.length = 0; },
    update(dt) {
      for (const b of bits) { b.t += dt; b.vy -= 18 * dt; const d = Math.exp(-dt * 1.6); b.vx *= d; b.vz *= d; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.a += b.w * dt; if (b.y < 0.05) { b.y = 0.05; b.vy = 0; b.vx *= 0.8; b.vz *= 0.8; b.w = 0; } }
      for (let i = bits.length - 1; i >= 0; i--) if (bits[i].t > bits[i].life) bits.splice(i, 1);
      for (const a of arcs) a.t += dt; for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].t > 0.2) arcs.splice(i, 1);
      for (const m of marks) m.t += dt; for (let i = marks.length - 1; i >= 0; i--) if (marks[i].done) marks.splice(i, 1);
    },
    drawMarks(g) {
      for (const m of marks) {
        const k = Math.min(1, m.t / m.dur), rr = P2.rng(m.seed), grow = Math.min(1, m.t * 5), pulse = 0.5 + 0.5 * Math.sin(m.t * (7 + k * 14));
        const pts = m.r ? Array.from({ length: 30 }, (_, i) => { const a = i / 30 * 6.283, q = m.r * grow * (0.95 + rr() * 0.1); return [m.x + Math.cos(a) * q, m.z + Math.sin(a) * q]; })
          : rect(m.x - m.w / 2 * grow, m.z - m.d / 2, m.x + m.w / 2 * grow, m.z + m.d / 2, rr);
        const path = (q = pts) => { g.beginPath(); q.forEach(([a, b], i) => { const [sx, sy] = proj(a, m.y, b); (i ? g.lineTo : g.moveTo).call(g, sx, sy); }); g.closePath(); };
        const [c0, c1] = m.gold ? ['#f0c24a', '#a8742a'] : ['#c22a1c', '#8f1710']; path(); g.globalAlpha = 0.2 + 0.26 * k + 0.08 * pulse; g.fillStyle = c0; g.fill();
        g.save(); path(); g.clip(); g.globalAlpha = 0.5; g.strokeStyle = c1; g.lineWidth = 0.14 * stage.S;   // nét gạch mực
        const b = m.r ? { x0: m.x - m.r, x1: m.x + m.r, z0: m.z - m.r, z1: m.z + m.r } : { x0: m.x - m.w / 2, x1: m.x + m.w / 2, z0: m.z - m.d / 2, z1: m.z + m.d / 2 }, D = b.z1 - b.z0;
        g.beginPath(); for (let u = b.x0 - D; u < b.x1; u += 0.85) { const p = proj(u, m.y, b.z1), q = proj(u + D, m.y, b.z0); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); g.restore();
        path(); g.globalAlpha = 0.9; g.strokeStyle = c1; g.lineJoin = 'round'; g.lineWidth = 0.13 * stage.S; g.stroke();
      }
    },
    draw(g) {
      for (const a of arcs) {
        const [sx, sy, k] = proj(a.x, a.y, a.z), S = stage.S * k, u = a.t / 0.2, R = 2.35 * S;
        g.save(); g.translate(sx, sy); g.scale(a.face, 0.72); g.rotate(-1.15 + u * 1.5); g.globalAlpha = 1 - u * u;
        for (const [o, c] of [[0.09 * S, stage.shadowColor], [0, a.col]]) { g.fillStyle = c; g.globalAlpha = (1 - u * u) * (o ? 0.35 : 1); g.beginPath(); g.arc(o, o, R, -0.85, 0.85); g.arc(o - 0.75 * S, o, R * 0.86, 0.68, -0.68, true); g.closePath(); g.fill(); }
        g.restore();
      }
      for (const b of bits) {
        const [sx, sy, k] = proj(b.x, b.y, b.z), s = b.s * stage.S * k, e = Math.min(1, (b.life - b.t) * 4);
        g.save(); g.translate(sx, sy); g.rotate(b.a); g.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(b.t * 9 + b.fl))); g.globalAlpha = 1;
        g.fillStyle = b.c; g.strokeStyle = P2.shade(b.c, -0.45); g.lineWidth = Math.max(0.6, s * 0.1); g.beginPath(); g.moveTo(-s * 0.5 * e, -s * 0.35 * e); g.lineTo(s * 0.45 * e, -s * 0.42 * e); g.lineTo(s * 0.52 * e, s * 0.36 * e); g.lineTo(-s * 0.42 * e, s * 0.42 * e); g.closePath(); g.fill(); g.stroke(); g.restore();
      }
    },
  };
  function rect(x0, z0, x1, z1, rr) { const o = [], n = 9, j = () => (rr() - 0.5) * 0.18; for (let i = 0; i < n; i++) o.push([x0 + (x1 - x0) * i / n, z0 + j()]); for (let i = 0; i < 5; i++) o.push([x1 + j(), z0 + (z1 - z0) * i / 5]); for (let i = 0; i < n; i++) o.push([x1 + (x0 - x1) * i / n, z1 + j()]); for (let i = 0; i < 5; i++) o.push([x0 + j(), z1 + (z0 - z1) * i / 5]); return o; }
  return F;
}
