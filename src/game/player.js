// Điều khiển Lạc Long Quân: đi, lướt né, đánh, bê và ném khối sắt.
import { createHero, HC } from '../art/hero.js';
export function createPlayer({ stage, input, fx, audio, at, maxHp = 5, carries, onHurt, onDown }) {
  const A = createHero(stage, at, carries);
  const P = { A, hp: maxHp, maxHp, inv: 0, carry: null, heat: 0, control: false, throwing: null, onSwing: null, onThrow: null, moved: 0, dashT: 0, down: false,
    get x() { return A.x; }, get z() { return A.z; },
    hurt(fromX, power = 1) {
      if (P.inv > 0 || P.dashT > 0 || P.down || !P.control) return false;
      P.hp -= power; P.inv = 1.5; kx = Math.sign(A.x - fromX || 1) * 9; A.hit(0.9); audio.hurt(); stage.shake(0.22); fx.burst(A.x, 2, A.z, [HC.red, HC.gold, HC.cream], { n: 12 }); onHurt?.(P.hp);
      if (P.hp <= 0) { P.down = true; P.control = false; P.carry = null; onDown?.(); } return true;
    },
    pull: [0, 0],
  };
  let cool = 0, dashCool = 0, kx = 0, dx = 1, dz = 0, stepAt = 0, foot = 0;
  P.update = (dt) => {
    cool -= dt; dashCool -= dt; P.inv = Math.max(0, P.inv - dt); P.dashT = Math.max(0, P.dashT - dt);
    let vx = 0, vz = 0; const x0 = A.x, z0 = A.z;
    if (P.control) {
      const ax = input.ax, az = input.az, m = Math.hypot(ax, az);
      if (m > 0.1) { const s = (P.carry ? 7.2 : 8.8) * Math.min(1, m) / m; vx = ax * s; vz = az * s; dx = ax / m; dz = az / m; if (Math.abs(ax) > 0.15) A.face = Math.sign(ax); }
      if (input.take('dash') && dashCool <= 0) { P.dashT = 0.24; dashCool = 0.62; audio.dash(); fx.burst(A.x, 1, A.z, [HC.jade, HC.jadeL, HC.cream], { n: 8, v: 4, up: 3, life: 0.5 }); if (m <= 0.1) { dx = A.face; dz = 0; } }
      const act = input.take('attack'), use = input.take('use');
      if (act || use) { if (P.carry) { if (act) P.onThrow?.(); } else if (P.onUse?.()) { /* đã nhặt */ } else if (act && cool <= 0) { cool = 0.34; A.swing(); audio.slash(); fx.slash(A.x + A.face * 0.5, 2.3, A.z + 0.2, A.face); P.onSwing?.(A.x + A.face * 1.4, A.z); } }
    }
    if (P.dashT > 0) { vx = dx * 23; vz = dz * 18; }
    vx += kx + P.pull[0]; vz += P.pull[1]; kx *= Math.exp(-dt * 9);
    if (vx || vz) stage.walk.move(A, vx * dt, vz * dt);
    const d = Math.hypot(A.x - x0, A.z - z0); if (P.control) P.moved += d;
    if (d > 1e-3 && P.dashT <= 0 && (stepAt += d) > 1.25) { stepAt = 0; audio.step({ foot: (foot ^= 1), pan: A.x / 20 }); }
    if (P.carry) { P.heat -= dt; if (P.heat <= 0 && P.carry === 'hot') { P.carry = 'cold'; P.onCold?.(); } }
    A.turn(dt); A.animate(dt, { dist: P.dashT > 0 ? 0 : d, carry: P.carry, dash: P.dashT > 0 ? 1 : 0 }); A.sync();
    const blink = P.inv > 0 && !P.down && Math.floor(P.inv * 11) % 2 === 1; for (const q of Object.values(A.parts)) q.p.dim = blink ? 0.4 : 0;
  };
  return P;
}
