// Bàn phím + cảm ứng → một trạng thái chung: trục đi (ax, az) và các nút vừa bấm.
const MAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  Space: 'attack', KeyJ: 'attack', KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyE: 'use', Enter: 'next', Escape: 'pause', KeyP: 'pause' };
export function createInput() {
  const held = new Set(), pressed = new Set(), stick = { x: 0, z: 0 };
  const I = {
    stick, held, enabled: false, onAny: null, onPause: null,
    get ax() { return stick.x || (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0); },
    get az() { return stick.z || (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0); },
    take(k) { const h = pressed.has(k); pressed.delete(k); return h; },
    press(k) { pressed.add(k); I.onAny?.(); }, clear() { pressed.clear(); }, release() { held.clear(); pressed.clear(); stick.x = stick.z = 0; },
  };
  addEventListener('keydown', (e) => {
    const k = MAP[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
    if (k === 'pause') { if (!e.repeat) I.onPause?.(); return; }
    I.onAny?.();
    if (!I.enabled) return;                       // để nút HTML nhận phím bình thường
    e.preventDefault(); if (!e.repeat) pressed.add(k); held.add(k);
  });
  addEventListener('keyup', (e) => held.delete(MAP[e.code]));
  addEventListener('blur', () => I.release());
  return I;
}
/** Cần ảo và nút bấm cho màn hình cảm ứng. */
export function bindTouch(I, root) {
  const pad = root.querySelector('.stick'), nub = pad.querySelector('i'); let id = null;
  const move = (e) => {
    const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; } nub.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`;
    I.stick.x = d < 0.2 ? 0 : x; I.stick.z = d < 0.2 ? 0 : y;
  };
  const end = (e) => { if (e.pointerId !== id) return; id = null; I.stick.x = I.stick.z = 0; nub.style.transform = ''; };
  pad.addEventListener('pointerdown', (e) => { id = e.pointerId; pad.setPointerCapture(id); I.onAny?.(); move(e); });
  pad.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end);
  for (const b of root.querySelectorAll('[data-act]')) b.addEventListener('pointerdown', (e) => { e.preventDefault(); I.press(b.dataset.act); });
  root.addEventListener('contextmenu', (e) => e.preventDefault());
}
