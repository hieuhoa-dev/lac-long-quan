// Kịch bản chạy theo đồng hồ của game: hàm sinh, yield số giây cần chờ hoặc yield một điều kiện.
export function createRunner() {
  const jobs = new Set();
  return { run(gen) { const j = { gen, wait: 0, until: null }; jobs.add(j); return { stop: () => jobs.delete(j), get done() { return !jobs.has(j); } }; },
    update(dt) { for (const j of [...jobs]) { if (!jobs.has(j)) continue; if (j.until) { if (!j.until()) continue; j.until = null; } else if ((j.wait -= dt) > 0) continue; const { value, done } = j.gen.next(); if (done) jobs.delete(j); else if (typeof value === 'function') j.until = value; else j.wait = value || 0; } },
    clear() { jobs.clear(); } };
}
export function* tween(dur, fn, ease = (u) => u * u * (3 - 2 * u)) { for (let t = 0; t < dur; t += 1 / 60) { fn(ease(t / dur)); yield 0; } fn(1); }
