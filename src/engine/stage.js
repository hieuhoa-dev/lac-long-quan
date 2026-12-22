// Sân khấu giấy 2D: một trang sách pop-up. Phép chiếu, bản in nền, bóng đổ và thứ tự vẽ lấy từ
// papercraft/templates/popup-2d/harness-2d.js (MIT, xikhar); phần viết lại cho game: nhiều trang nối tiếp,
// mảnh giấy thêm/xóa khi đang chơi, góc xoay quanh khớp, hook cập nhật và lớp vẽ riêng, rung khung hình.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
import { FlapSpring, windSway, WalkField } from '../../vendor/papercraft/lib/paper-motion.js';

const RATIO = 16 / 9;
const free = (c) => { if (c) { c.width = c.height = 0; } };
function freeSprite(s) { for (const k of ['img', 'dark', 'back', 'flash', 'shadow']) free(s[k]); }
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const HAS_FILTER = (() => { const x = mk(1, 1).getContext('2d'); return typeof x.filter === 'string'; })();

/** Vẽ src lên x có làm mờ + chỉnh màu. Safari không có ctx.filter: thu nhỏ rồi phóng lại để giả độ mờ. */
function soft(x, src, dx, dy, dw, dh, blur, grade) {
  if (HAS_FILTER) { x.filter = `${blur > 0.4 ? `blur(${blur}px) ` : ''}${grade || ''}`.trim() || 'none'; x.drawImage(src, dx, dy, dw, dh); x.filter = 'none'; return; }
  if (blur <= 0.4) { x.drawImage(src, dx, dy, dw, dh); return; }
  const k = Math.max(1, blur * 1.6), m = Math.ceil(blur * 2), s = mk((dw + 2 * m) / k, (dh + 2 * m) / k), sx = s.getContext('2d');
  sx.imageSmoothingQuality = 'high'; sx.drawImage(src, m / k, m / k, dw / k, dh / k);
  x.imageSmoothingQuality = 'high'; x.drawImage(s, dx - m, dy - m, dw + 2 * m, dh + 2 * m);
}

let sharedSheet = null;
// bản in của trang đang mở, giữ lại khi chơi lại để dựng ngay; sang trang khác thì bỏ
const book = { id: null, sprites: new Map(), sheets: new Map() };

export function createStage(cv, { id = 'page', across = 44, pitch = 40, dist = 70, focus = 0.55, band = 0.42, ramp = 0.34, maxBlur = 7, light = [-0.7, 1.1, 0.4],
  grade = 'saturate(1.18) contrast(1.06)', ground = '#d9d2c2', shadow = '#6e3010', kraft = '#c9a77c', shadowA = 0.46, cast = null, walk: walkOpts = { step: 0.6, radius: 0.4 } } = {}) {
  const g = cv.getContext('2d');
  const sinP = Math.sin(pitch * Math.PI / 180), cosP = Math.cos(pitch * Math.PI / 180), pr0 = pitch * Math.PI / 180;
  const L = (() => { const n = Math.hypot(...light); return light.map((v) => v / n); })();
  let S = 1, CX = 0, CY = 0, shakeX = 0, shakeY = 0;
  function resize() { S = cv.width / across; CX = cv.width / 2; CY = focus * cv.height - (focus - 0.5) * cv.width / RATIO; }
  resize();
  const depthK = (z) => dist / (dist - z * cosP);
  const proj = (x, y, z) => { const k = depthK(z); return [CX + shakeX + x * S * k, CY + shakeY + (z * sinP - y * cosP) * S * k, k]; };
  const S0 = S, H0 = cv.height, W0 = cv.width, CY0 = CY;
  const BLUR = maxBlur * H0 / 1080;
  const Q = Math.min(52, Math.max(16, S0 * 1.25));
  const blurAt = (fy) => BLUR * Math.min(1, Math.max(0, Math.abs(fy - focus) - band / 2) / ramp);
  const sheet = sharedSheet || (sharedSheet = P2.paperSheet({ size: 512, color: '#fbf4e8', seed: 9 }));
  const zAt = (fy) => { const v = (fy * H0 - CY0) / S0; return v * dist / (sinP * dist + v * cosP); };
  const zTop = zAt(0), zBot = zAt(1), halfAt = (z) => across / 2 / depthK(z);

  const bid = `${id}@${cv.width}`; if (book.id !== bid) { for (const s of book.sprites.values()) freeSprite(s); for (const c of book.sheets.values()) free(c); book.sprites.clear(); book.sheets.clear(); book.id = bid; }
  const spriteCache = book.sprites, keep = (k, make) => { let v = book.sheets.get(k); if (!v) book.sheets.set(k, v = make()); return v; };
  // ---- bản in mặt đất --------------------------------------------------------------------------------------------
  const GX0 = -Math.ceil(halfAt(zTop) + 6), GX1 = -GX0, GZ0 = Math.floor(zTop - 6), GZ1 = Math.ceil(zBot + 5), GQ = Math.min(20, Q);
  let groundSheet = null, groundLayer = null;
  function printGround(draw, { seed = 31 } = {}) { groundSheet = keep('ground', () => paintGround(draw, seed)); groundLayer = book.sheets.get('layer') || null; }
  function paintGround(draw, seed) {
    const rnd = P2.rng(seed), c = mk((GX1 - GX0) * GQ, (GZ1 - GZ0) * GQ), x = c.getContext('2d'), W = c.width, H = c.height;
    const X = (wx) => (wx - GX0) * GQ, Z = (wz) => (wz - GZ0) * GQ;
    x.fillStyle = ground; x.fillRect(0, 0, W, H);
    const washes = (cols, sets = [[50, 8, 20, 0.3], [180, 2.5, 7, 0.2], [600, 0.5, 1.6, 0.12]]) => {
      for (const [n, r0, r1, a] of sets) for (let i = 0; i < n; i++) {
        const px = rnd() * W, py = rnd() * H, r = (r0 + rnd() * (r1 - r0)) * GQ, col = cols[Math.floor(rnd() * cols.length)];
        const gr = x.createRadialGradient(px, py, 0, px, py, r);
        gr.addColorStop(0, P2.rgba(col, a * 0.6)); gr.addColorStop(0.78, P2.rgba(col, a)); gr.addColorStop(0.9, P2.rgba(P2.shade(col, -0.15), a * 1.2)); gr.addColorStop(1, P2.rgba(col, 0));
        x.fillStyle = gr; x.fillRect(px - r, py - r, 2 * r, 2 * r);
      }
    };
    // mảnh giấy xé: viền xơ nhạt rồi tới màu
    const torn = (pts, col, rim = '#f3e8cc', w = 0.35) => {
      const path = () => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo : x.moveTo).call(x, X(a), Z(b))); x.closePath(); };
      path(); x.save(); x.shadowColor = P2.rgba(shadow, 0.5); x.shadowBlur = 0.3 * GQ; x.shadowOffsetX = 0.12 * GQ; x.shadowOffsetY = 0.1 * GQ;
      x.strokeStyle = x.fillStyle = rim; x.lineWidth = 2 * w * GQ; x.lineJoin = 'round'; x.stroke(); x.restore();
      path(); x.fillStyle = col; x.fill();
    };
    draw({ x, W, H, GQ, X, Z, GX0, GX1, GZ0, GZ1, rnd, washes, torn });
    x.globalCompositeOperation = 'multiply'; x.fillStyle = x.createPattern(sheet, 'repeat'); x.fillRect(0, 0, W, H);
    return c;
  }
  const M = 0.03;                                         // lề dư quanh khung để rung không lộ mép
  function buildGround() {
    const w = Math.ceil(cv.width * (1 + 2 * M)), h = Math.ceil(cv.height * (1 + 2 * M)), ox = cv.width * M, oy = cv.height * M;
    const c = mk(w, h), x = c.getContext('2d'), sx0 = shakeX, sy0 = shakeY; shakeX = shakeY = 0;
    x.fillStyle = ground; x.fillRect(0, 0, w, h);
    if (groundSheet) {
      x.imageSmoothingQuality = 'medium';
      const N = 170, dz = (GZ1 - GZ0) / N; if (HAS_FILTER) x.filter = grade;
      for (let i = 0; i < N; i++) {
        const z0 = GZ0 + i * dz, y0 = proj(0, 0, z0)[1], y2 = proj(0, 0, z0 + dz)[1], k = depthK(z0 + dz / 2);
        x.drawImage(groundSheet, 0, i * dz * GQ, groundSheet.width, Math.min(dz * GQ, groundSheet.height - i * dz * GQ), ox + CX + GX0 * S * k, oy + y0, (GX1 - GX0) * S * k, y2 - y0 + 0.75);
      }
      if (HAS_FILTER) x.filter = 'none';
    }
    const b = mk(w, h), bx = b.getContext('2d'); soft(bx, c, 0, 0, w, h, BLUR * cv.width / W0, '');
    bx.globalCompositeOperation = 'destination-in';
    const gr = bx.createLinearGradient(0, oy, 0, oy + cv.height);
    for (let i = 0; i <= 24; i++) gr.addColorStop(i / 24, `rgba(0,0,0,${blurAt(i / 24) / BLUR})`);
    bx.fillStyle = gr; bx.fillRect(0, 0, w, h);
    x.drawImage(b, 0, 0); free(b); groundLayer = c; book.sheets.set('layer', c); shakeX = sx0; shakeY = sy0;
  }

  // ---- mảnh giấy ---------------------------------------------------------------------------------------------------
  const pieces = [], layers = [], updaters = [], overlays = [];
  let rnd = P2.rng(31), uid = 0;
  /** In một lần; key giống nhau thì nhiều mảnh dùng chung một bản in. */
  function sprite(pts, paint, { seed = 3, holes = null, blur = 0, base = true } = {}) {
    const pr = P2.printCard(pts, { pxPerUnit: Q, sheet, seed, holes, paint: (P) => {
      paint(P);
      if (base) P.draw((gg) => { const gr = gg.createLinearGradient(0, P.box.y0, 0, P.box.y0 + 0.4); gr.addColorStop(0, 'rgba(60,34,14,0.16)'); gr.addColorStop(1, 'rgba(60,34,14,0)'); gg.fillStyle = gr; gg.fillRect(P.box.x0 - 1, P.box.y0 - 1, P.box.w + 2, 1.4); });
      P.rim({ width: 0.075, skip: base ? (x0, y0, x1, y1) => Math.abs(y0 - P.box.y0) < 1e-6 && Math.abs(y1 - P.box.y0) < 1e-6 : null });
    } });
    const q = pr.pxPerUnit, box = pr.box, W = pr.canvas.width, H = pr.canvas.height, bl = blur * q / S0, pad = Math.ceil(bl * 2 + 3);
    const img = mk(W + 2 * pad, H + 2 * pad); soft(img.getContext('2d'), pr.canvas, pad, pad, W, H, bl, grade);
    const tint = (src, col) => { const c = mk(src.width, src.height), x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return c; };
    const dark = tint(img, '#2a1608'), back = tint(img, P2.mix(pr.mean || kraft, kraft, 0.6)), flash = tint(img, '#fff0cf');
    const sb = Math.max(1.5, 0.05 * box.h * q / 2) + bl / 2, sp = Math.ceil(sb * 2 + 3), sh0 = mk(W / 2 + 2 * sp, H / 2 + 2 * sp);
    soft(sh0.getContext('2d'), pr.canvas, sp, sp, W / 2, H / 2, sb, '');
    const sh = tint(sh0, shadow); free(sh0); free(pr.canvas);
    return { img, dark, back, flash, shadow: sh, sp, pad, q, box };
  }
  function piece(pts, paint, { x = 0, z = 0, y = 0, seed = uid * 7 + 3, twoSided = false, sway = 0, yaw = 0, slotted = false, sharp = false, holes = null, float = false, bob = 0, over = false,
    base = true, open = 0, manual = false, visible = true, scale = 1 } = {}) {
    const b = P2.bbox(pts), k0 = depthK(z), fy = (CY0 + (z * sinP - (y + b.h / 2) * cosP) * S0 * k0) / H0, blur = sharp ? 0 : Math.round(blurAt(fy) / k0 * 2) / 2;
    const kk = paint?.art && `${paint.art}|${blur}|${base}`; let sp = kk && spriteCache.get(kk);
    if (!sp) { sp = sprite(pts, paint, { seed, holes, base, blur }); if (kk) spriteCache.set(kk, sp); else sp.own = true; }
    const p = { id: uid++, sp, box: sp.box, x, y, z, sway, slotted, yaw, cy: Math.cos(yaw), float, bob, over, twoSided, flip: 1, rot: 0, pivot: [0, 0], rest: 0, visible, scale, hit: 0, dim: 0, jit: rnd() * 0.04,
      spring: new FlapSpring({ p: open, size: Math.min(1, sp.box.h / 12) }), manual, wait: 0, pending: null, dead: false };
    pieces.push(p); return p;
  }
  function remove(p) { p.dead = true; const i = pieces.indexOf(p); if (i >= 0) pieces.splice(i, 1); if (p.sp.own) freeSprite(p.sp); }

  // ---- vẽ ------------------------------------------------------------------------------------------------------------
  let t = 0;
  const wrap = (d) => Math.max(0, (d + 0.3) / 1.3);
  const pool = (() => { const c = mk(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, P2.rgba(shadow, 0.9)); gr.addColorStop(0.55, P2.rgba(shadow, 0.45)); gr.addColorStop(1, P2.rgba(shadow, 0)); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return c; })();
  const reset = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; };
  function drawShadow(s) {
    const { p, phi, bx, by } = s, o = Math.min(1, Math.max(0, p.spring.p)); if (o < 0.02) return;
    const a = Math.cos(phi) * (cast ? cast[0] : -L[0] / L[1]), bz = Math.sin(phi) + Math.cos(phi) * (cast ? cast[1] : -L[2] / L[1]), src = p.shade || p.sp, qs = src.q / 2, sp = src.sp, box = src.box, Sk = s.s, f = p.flip;
    const A = Sk * p.cy * f / qs, C = -Sk * a / qs, D = -Sk * sinP * bz / qs;
    g.globalAlpha = (p.shadeA ?? shadowA) * o;
    g.setTransform(A, 0, C, D, bx + Sk * p.cy * f * box.x0 + Sk * a * box.y1 - sp * A - sp * C, by + Sk * sinP * bz * box.y1 - sp * D);
    g.drawImage(src.shadow, 0, 0);
  }
  function drawContact(s) {
    const o = Math.min(1, Math.max(0, s.p.spring.p)); if (o < 0.05) return;
    const w = s.p.box.w * s.s * s.p.cy * 0.52, h = Math.max(2, 0.4 * s.s * sinP), cx = s.bx + s.s * s.p.cy * (s.p.box.x0 + s.p.box.x1) / 2 * s.p.flip + w * 0.1;
    g.setTransform(w, 0, 0, h, cx, s.by); g.globalAlpha = 0.6 * o; g.drawImage(pool, -1, -1, 2, 2);
  }
  function drawCard(s) {
    const { p, phi, k, bx, by } = s, { box, sp } = p, { q, pad } = sp, Sk = s.s, sx = Sk * p.cy * p.flip, K = k * Sk;
    if (Math.abs(k) < 0.004) return;
    const front = k > 0, nL = front ? -Math.sin(phi) * L[1] + Math.cos(phi) * L[2] * p.cy - Math.sin(p.yaw) * L[0] : Math.sin(phi) * L[1] - Math.cos(phi) * L[2];
    const lit = Math.min(1, 0.62 + 0.3 * wrap(nL) + 0.12 * Math.max(0, k));
    const c = Math.cos(p.rot), n = Math.sin(p.rot), [px, py] = p.pivot, u0 = box.x0 - pad / q - px, v0 = box.y1 + pad / q - py;
    const put = (m, darkK) => {
      const X = sx * m;
      g.setTransform(X * c / q, -K * n / q, X * n / q, K * c / q, bx + X * (px + u0 * c - v0 * n), by - K * (py + u0 * n + v0 * c));
      g.drawImage(front || p.twoSided ? sp.img : sp.back, 0, 0);
      const a = Math.min(0.9, (1 - lit) * 0.9 + darkK + p.dim); if (a > 0.005) { g.globalAlpha = a; g.drawImage(sp.dark, 0, 0); g.globalAlpha = 1; }
      if (p.hit > 0) { g.globalAlpha = Math.min(0.85, p.hit); g.drawImage(sp.flash, 0, 0); g.globalAlpha = 1; }
    };
    put(1, 0);
    if (p.slotted && front && k > 0.2) put(0.16, 0.22);
  }
  function render() {
    if (!groundLayer) buildGround();
    reset(); g.imageSmoothingQuality = 'medium';
    g.drawImage(groundLayer, -cv.width * M + shakeX, -cv.height * M + shakeY);
    const st = [];
    for (const p of pieces) {
      if (!p.visible || (p.manual && p.pending === null && p.spring.p < 0.02)) continue;   // thẻ chờ còn nằm phẳng thì chưa in ra
      const sway = p.sway ? windSway(t, p.x, p.z, { amp: 1.4 * p.sway, heroHeight: 3.2 }) : 0;
      const phi = (1 - p.spring.p) * Math.PI / 2 + sway * Math.min(1, p.spring.p), y = p.y + (p.bob ? Math.sin(t * 1.3 + p.jit * 150) * p.bob : 0);
      const [bx, by, k] = proj(p.x, y, p.z);
      st.push({ p, phi, k: Math.cos(phi + pr0), bx, by, s: S * k * p.scale, z: p.z + (p.rest || 0) });
    }
    for (const l of layers) if (l.under) { g.save(); l.under(g); g.restore(); reset(); }
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawShadow(s);
    for (const s of st) if (!(s.p.y > 0.01) && !s.p.float) drawContact(s);
    reset();
    // mảnh còn nằm sấp vẽ trước (gần nhất ở dưới cùng), rồi mảnh đứng từ xa tới gần; over: nằm sấp nhưng đè lên sàn (đuôi quật)
    const flat = st.filter((s) => s.k <= 0 && !s.p.over).sort((a, b) => b.z - a.z);
    const up = [...st.filter((s) => s.k > 0 || s.p.over), ...layers.filter((l) => l.draw).map((l) => ({ layer: l, z: l.z }))].sort((a, b) => a.z - b.z);
    for (const s of flat) drawCard(s);
    for (const s of up) {
      if (s.layer) { reset(); g.save(); s.layer.draw(g); g.restore(); continue; }
      if (s.p.y > 0.01 && !s.p.float) { drawShadow(s); drawContact(s); g.globalAlpha = 1; }
      drawCard(s);
    }
    reset();
    for (const f of overlays) { g.save(); f(g); g.restore(); reset(); }
    const vg = g.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * 0.5, cv.width / 2, cv.height / 2, cv.height * 1.05);
    vg.addColorStop(0, P2.rgba(shadow, 0)); vg.addColorStop(1, P2.rgba(shadow, 0.3)); g.fillStyle = vg; g.fillRect(0, 0, cv.width, cv.height);
  }

  // ---- cập nhật ------------------------------------------------------------------------------------------------------
  let shakeAmp = 0;
  const stage = {
    P2, g, proj, L, zTop, zBot, zAt, halfAt, sheet, Q, mk, grade, shadowColor: shadow, printGround, piece, remove, pieces, layers, overlays, walk: new WalkField(walkOpts), sprite,
    get S() { return S; }, get t() { return t; }, across, onFlap: null,
    memo: keep, onUpdate: (f) => updaters.push(f),
    reseed: (n) => { rnd = P2.rng(n); return rnd; },
    /** Gập / dựng cả trang: mảnh xa nằm trên cùng của chồng giấy nên dựng trước. Trả về số giây cần chờ. */
    setOpen(o) {
      const zs = pieces.map((p) => p.z), a = Math.min(...zs), b = Math.max(...zs);
      for (const p of pieces) { if (p.manual) continue; const k = (p.z - a) / Math.max(1e-6, b - a); p.wait = 0.1 + (o ? k * 1.0 : (1 - k) * 0.55) + p.jit; p.pending = o ? 1 : 0; }
      return o ? 1.9 : 1.5;
    },
    /** Bóng của thẻ này lấy theo hình khác (kẻ giả dạng để lộ cái đuôi). */
    shadeOf([pts, paint]) { const p = stage.piece(pts, paint, { sharp: true, visible: false, manual: true }), sp = p.sp; pieces.splice(pieces.indexOf(p), 1); return sp; },
    raise(p, up = true, wait = 0) { if (!up) p.manual = true; /* gập rồi thì cất đi */ p.pending = up ? 1 : 0; p.wait = wait; },
    shake(a) { shakeAmp = Math.max(shakeAmp, a); },
    update(dt) {
      t += dt;
      for (const f of updaters) f(dt, t);
      for (const p of pieces) {
        if (p.pending !== null) { p.wait -= dt; if (p.wait <= 0) { p.spring.set(p.pending); stage.onFlap?.({ size: Math.min(1, p.box.h / 12), up: p.pending === 1, pan: p.x / (across / 2), key: p.id }); p.pending = null; } }
        p.spring.step(dt); if (p.hit > 0) p.hit = Math.max(0, p.hit - dt * 5);
      }
      shakeAmp *= Math.exp(-dt * 7); const a = shakeAmp * S;
      shakeX = shakeAmp > 0.004 ? Math.sin(t * 71) * a : 0; shakeY = shakeAmp > 0.004 ? Math.sin(t * 93 + 1) * a * 0.7 : 0;
    },
    render, resize() { resize(); free(groundLayer); groundLayer = null; book.sheets.delete('layer'); },
    dispose() { for (const p of pieces) if (p.sp.own) freeSprite(p.sp); groundSheet = groundLayer = null; pieces.length = layers.length = updaters.length = overlays.length = 0; },
  };
  return stage;
}

/** Rối giấy: nhiều thẻ đi theo một gốc (x, y, z), lật theo hướng nhìn, cùng dựng / gập. parts: { tên: { p, dx, dy, dz } } */
export function createActor(stage, { x = 0, y = 0, z = 0 } = {}) {
  const A = { x, y, z, face: 1, flip: 1, parts: {}, lift: 0, visible: true,
    add(name, [pts, paint], o = {}) {
      const { dx = 0, dy = 0, dz = 0, pivot = [0, 0], float = true, ...rest } = o;
      const p = stage.piece(pts, paint, { sharp: true, float, base: !float, manual: !!A.root, ...rest });
      p.pivot = pivot; A.parts[name] = { p, dx, dy, dz, rot: 0, ox: 0, oy: 0 }; if (!A.root) A.root = p; A.sync(); return A.parts[name];
    },
    sync() {
      for (const q of Object.values(A.parts)) {
        const p = q.p; p.x = A.x + (q.dx + q.ox) * A.flip; p.z = A.z; p.rest = q.dz; p.y = A.y + A.lift + q.dy + q.oy; p.rot = q.rot; p.flip = A.flip;
        if (p !== A.root) p.spring.p = A.root.spring.p; if (q.hidden || !A.visible) p.visible = false; else p.visible = true;
      }
    },
    turn(dt) { A.flip += (A.face - A.flip) * (1 - Math.exp(-dt * 18)); if (Math.abs(A.flip) < 0.3 && Math.sign(A.flip) !== A.face) A.flip = 0.3 * A.face; },
    hit(k = 0.85) { for (const q of Object.values(A.parts)) q.p.hit = k; },
    remove() { for (const q of Object.values(A.parts)) stage.remove(q.p); },
  };
  return A;
}
