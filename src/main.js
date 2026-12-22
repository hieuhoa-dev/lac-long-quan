import { createInput, bindTouch } from './engine/input.js';
import { createAudio } from './engine/audio.js';
import { createHud } from './game/hud.js';
import { createChapter1Boss } from './chapters/ch1-boss.js';
import { BOOK } from './chapters/index.js';
import { T } from './text/vi.js';

const cv = document.getElementById('c'), input = createInput(), audio = createAudio(), hud = createHud(input);
const store = { get(k) { try { return localStorage.getItem('llq.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('llq.' + k, v); } catch { /* trang bị chặn lưu trữ */ } } };
const touch = matchMedia('(pointer: coarse)').matches; document.body.classList.toggle('touch', touch); bindTouch(input, document.getElementById('touch'));
let page = null, playing = false, paused = false, cur = 0, mem = {};
const PX = 1600;                                   // khung vẽ tối đa: đủ nét mà vẫn nhẹ
function fit() {
  const box = document.getElementById('stage').getBoundingClientRect(), w = Math.min(box.width, box.height * 16 / 9), k = Math.min(2, devicePixelRatio || 1), W = Math.max(640, Math.min(PX, Math.round(w * k)));
  cv.style.width = w + 'px'; cv.style.height = w * 9 / 16 + 'px'; document.documentElement.style.setProperty('--u', w / 100 + 'px');
  if (cv.width !== W) { cv.width = W; cv.height = Math.round(W * 9 / 16); page?.resize(); }
}
const soundLabel = () => `${T.sound}: ${audio.muted ? T.off : T.on}`;
function toggleSound(b) { audio.unlock(); audio.setMuted(!audio.muted); store.set('muted', audio.muted ? '1' : ''); b.textContent = soundLabel(); }
const at = (id) => Math.max(0, BOOK.findIndex((b) => b.id === id)), P = () => BOOK[cur];
const reach = () => Math.max(-1, at(store.get('page') || BOOK[0].id)), started = () => store.get('page') !== null;
function load(skipIntro) { page?.dispose(); hud.show(false); hud.say('', 0); paused = false; playing = true; page = P().make({ cv, input, audio, hud, skipIntro, mem, onWin: () => win(), onLose: () => lose() }); }
/** Mở trang thứ i (số hoặc mã trang). again: chơi lại, bỏ qua lời kể. */
function begin(i, again = false) {
  audio.unlock(); hud.closeSheet(); cur = typeof i === 'string' ? at(i) : i; if (!again) mem = {}; store.set('page', P().id); store.set('far', Math.max(cur, +store.get('far') || 0)); load(again); input.release(); input.enabled = true;
}
function cover() {
  input.enabled = false; playing = false; hud.show(false); audio.stop();
  const idle = () => { page?.dispose(); page = createChapter1Boss({ cv, input, audio, hud, skipIntro: true, idle: true }); }; if (page) idle(); else setTimeout(() => { if (!page) idle(); }, 60);
  const go = started() && reach() > 0;
  hud.sheet({ kind: 'cover', title: T.title, text: T.lead, kicker: T.subtitle, note: touch && innerHeight > innerWidth ? T.rotate : '', keys: !touch, actions: [...(go ? [[T.resume, () => begin(reach())]] : []), [T.start, () => begin(0)], ...(+store.get('far') > 0 ? [[T.pick, pick]] : []), [soundLabel(), toggleSound]] });
}
function pick() {
  const far = +store.get('far') || 0, firsts = BOOK.map((b, i) => [b, i]).filter(([b, i]) => b.ch && BOOK[i - 1]?.ch !== b.ch);
  hud.sheet({ kind: 'cover', kicker: T.title, title: T.pick, text: T.pickText, actions: [...firsts.filter(([, i]) => i <= far).map(([b, i]) => [T.chapters[b.ch], () => begin(i)]), [T.back, cover]] });
}
function next() { if (cur + 1 < BOOK.length) begin(cur + 1); else cover(); }
function win() { input.enabled = false; const e = P().end; if (!e) { next(); return; } if (cur + 1 < BOOK.length) { store.set('page', BOOK[cur + 1].id); store.set('far', Math.max(cur + 1, +store.get('far') || 0)); }
  hud.sheet({ kicker: T.chapters[P().ch], title: e.title, text: e.text, note: e.note || '', actions: cur + 1 < BOOK.length ? [[T.goOn, next], [T.restart, () => begin(cur, true)], [T.home, cover]] : [[T.home, cover]] }); }
function lose() { const [a, b] = P().lose || [T.fall, T.fallText]; input.enabled = false; hud.sheet({ kicker: T.chapters[P().ch], title: a, text: b, actions: [[T.again, () => begin(cur, true)], [T.home, cover]] }); }
function pause(v) {
  if (!page || !playing || page.G.over || (v && hud.sheetOpen) || v === paused) return; paused = v; input.release(); input.enabled = !v; audio.pause(v);
  if (v) hud.sheet({ title: T.paused, kicker: T.title, text: T.chapters[P().ch] || '', keys: !touch, actions: [[T.resume, () => pause(false)], [T.again, () => { audio.pause(false); begin(cur, true); }], [T.home, () => { audio.pause(false); paused = false; cover(); }], [soundLabel(), toggleSound]] }); else hud.closeSheet();
}
input.onPause = () => pause(!paused); document.getElementById('pause').addEventListener('click', () => pause(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
addEventListener('resize', fit); new ResizeObserver(fit).observe(document.getElementById('stage'));
if (store.get('muted')) audio.setMuted(true);
fit(); if (location.hash !== '#nocover') cover();

// nhịp cố định 1/60 giây; mất nhịp quá 1/12 giây thì bỏ qua phần dư
const DT = 1 / 60; let last = performance.now(), acc = 0, auto = true;
function tick(dt) { if (page && !paused) { page.update(dt); hud.update(dt); } }
function frame(now) { if (auto) { acc = Math.min(1 / 12, acc + (now - last) / 1000); while (acc >= DT) { tick(DT); acc -= DT; } page?.render(); } last = now; requestAnimationFrame(frame); }
requestAnimationFrame(frame);
window.__game = { get page() { return page; }, input, step(s) { auto = false; for (let i = 0; i < Math.round(s * 60); i++) tick(DT); page?.render(); }, resume() { auto = true; }, begin, cover, get cur() { return P()?.id; }, BOOK, ready: true };
