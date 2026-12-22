// Âm thanh: tiếng giấy của papercraft + trống đồng, sóng, kim khí tổng hợp bằng WebAudio. Không dùng tệp âm thanh.
import { PaperSound } from '../../vendor/papercraft/lib/paper-sound.js';
import { FeltPianoPlayer } from '../../vendor/papercraft/lib/paper-music.js';

export function createAudio() {
  const paper = new PaperSound(); let ctx = null, bus = null, noise = null, music = null, muted = false, drums = null, ducked = false;
  const A = {
    get muted() { return muted; },
    unlock() {
      try {
        ctx = paper.unlock(); if (bus) return;
        bus = ctx.createGain(); bus.gain.value = muted ? 0 : 0.5; bus.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823 - 1; }
      } catch { ctx = null; }
    },
    setMuted(m) { muted = m; paper.setMuted(m); if (bus) bus.gain.setTargetAtTime(m ? 0 : 0.5, ctx.currentTime, 0.02); music?.setMuted(m); },
    flap: (o) => paper.flap(o), step: (o) => paper.step({ surface: 'wood', ...o }),
    /** Trống đồng: mặt trống trầm + vài hoạ âm kim loại lệch. */
    drum(v = 1, when = 0, f = 88) { tone(f * 1.5, f, 0.5, 0.75 * v, 'sine', when); tone(f * 2.76, f * 2.7, 0.35, 0.13 * v, 'triangle', when); tone(f * 5.4, f * 5.3, 0.2, 0.05 * v, 'triangle', when); hiss(900, 0.05, 0.25 * v, when); },
    slash() { hiss(2600, 0.13, 0.22, 0, 900); }, dash() { hiss(1200, 0.18, 0.16, 0, 500); }, throw() { hiss(700, 0.3, 0.25, 0, 1800); },
    thud() { tone(120, 38, 0.45, 0.9); hiss(300, 0.25, 0.5); }, splash() { hiss(900, 0.7, 0.35, 0, 300); hiss(3200, 0.35, 0.1, 0.05); },
    clank() { tone(740, 720, 0.4, 0.13, 'triangle'); tone(1130, 1110, 0.3, 0.08, 'triangle'); hiss(3000, 0.05, 0.2); }, sizzle() { hiss(4200, 1.1, 0.26, 0, 1500); },
    hurt() { tone(220, 90, 0.22, 0.4, 'triangle'); hiss(500, 0.12, 0.3); }, chop() { hiss(1800, 0.09, 0.4, 0, 400); tone(170, 70, 0.18, 0.5); },
    roar() { tone(95, 42, 1.3, 0.5, 'sawtooth', 0, 320); tone(142, 58, 1.1, 0.22, 'sawtooth', 0.05, 420); hiss(260, 1.2, 0.4); },
    good() { [69, 72, 76, 81].forEach((m, i) => tone(440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), 0.9, 0.1, 'triangle', i * 0.09)); },
    talk() { [0, 0.09, 0.2].forEach((t, i) => tone(330 + i * 60, 300 + i * 50, 0.09, 0.09, 'triangle', t)); }, puff() { hiss(1500, 0.4, 0.3, 0, 400); tone(520, 180, 0.3, 0.12, 'triangle'); }, chime() { [76, 81].forEach((m, i) => tone(440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), 0.5, 0.12, 'triangle', i * 0.07)); }, fire() { hiss(700, 0.5, 0.3, 0, 1600); },
    async play(score, beat = null) {
      A.stop(); if (!ctx || !score) return; music = new FeltPianoPlayer(score); music.setMuted(muted); const mine = music;
      try { music.unlock(ctx); await music.start(); } catch { return; }
      if (mine !== music || !beat) return;
      const spb = 60 / score.bpm; let next = ctx.currentTime + 0.15, i = 0;
      drums = setInterval(() => { if (next < ctx.currentTime) next = ctx.currentTime + 0.05; while (next < ctx.currentTime + 0.5) { const v = beat[i % beat.length]; if (v && !muted && !ducked) A.drum(v * 0.32, next - ctx.currentTime, i % 8 === 0 ? 66 : 84); next += spb / 2; i++; } }, 120);
    },
    stop() { music?.stop(); music = null; clearInterval(drums); drums = null; },
    pause(p) { ducked = p; if (ctx) { if (p) ctx.suspend(); else ctx.resume(); } },
  };
  function env(v, dur, when) { const e = ctx.createGain(), t = ctx.currentTime + when; e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.008); e.gain.exponentialRampToValueAtTime(0.0001, t + dur); e.connect(bus); return [e, t]; }
  const ok = () => bus && !muted && ctx.state === 'running';
  function tone(f0, f1, dur, v, type = 'sine', when = 0, lp = 0) {
    if (!ok()) return; const [e, t] = env(v, dur, when), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
    if (lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(e); } else o.connect(e); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(f0, dur, v, when = 0, f1 = f0) {
    if (!ok()) return; const [e, t] = env(v, dur, when), n = ctx.createBufferSource(), f = ctx.createBiquadFilter(); n.buffer = noise; n.loop = true; f.type = 'bandpass'; f.Q.value = 0.8;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); n.connect(f); f.connect(e); n.start(t, Math.random()); n.stop(t + dur + 0.05);
  }
  return A;
}
// Giai điệu tự viết, thang ngũ cung (la đô rê mi son).
export const SEA_BATTLE = { bpm: 104, gain: 0.4, bars: [
  { chord: [45, 52], bass: [[0, 33], [2, 40]], melody: [[0, 69], [1.5, 72], [2, 74], [3, 72]] },
  { chord: [43, 50], bass: [[0, 31], [2, 38]], melody: [[0, 67], [1, 69], [2.5, 64]] },
  { chord: [45, 52], bass: [[0, 33], [2, 40]], melody: [[0, 76], [1.5, 74], [2, 72], [3, 69]] },
  { chord: [40, 47], bass: [[0, 28], [2, 35]], melody: [[0, 67], [1.5, 64], [3, 62]] } ] };
export const SEA_BEAT = [1, 0, 0.5, 0.35, 0.8, 0, 0.5, 0];
const bars = (...b) => b.map(([c, r, m]) => ({ chord: c, bass: [[0, r], [2, r + 7]], melody: m }));
export const VILLAGE = { bpm: 76, gain: 0.36, bars: bars([[45, 52], 33, [[0, 69], [1, 72], [2, 74], [3.5, 72]]], [[48, 55], 36, [[0, 76], [2, 74], [3, 72]]], [[43, 50], 31, [[0, 67], [1.5, 69], [2.5, 72]]], [[45, 52], 33, [[0, 69], [2, 64]]]) };
export const AUTUMN = { bpm: 82, gain: 0.36, bars: bars([[50, 57], 38, [[0, 74], [0.5, 77], [1.5, 79], [3, 77]]], [[45, 52], 33, [[0, 72], [1, 69], [2, 72]]], [[48, 55], 36, [[0, 79], [1.5, 77], [2.5, 74]]], [[50, 57], 38, [[0, 74], [3, 69]]]) };
export const FOX = { bpm: 116, gain: 0.4, bars: bars([[50, 57], 38, [[0, 74], [0.5, 77], [1, 74], [2.5, 81], [3, 79]]], [[46, 53], 34, [[0, 77], [1.5, 74], [2, 70]]], [[48, 55], 36, [[0, 72], [0.5, 74], [1, 77], [3, 79]]], [[45, 52], 33, [[0, 81], [1.5, 79], [2.5, 76]]]) };
export const FOX_BEAT = [0.9, 0, 0.35, 0.5, 0, 0.4, 0.8, 0.3];
export const FOREST = { bpm: 66, gain: 0.38, bars: bars([[40, 47], 28, [[0, 64], [2, 67], [3, 71]]], [[43, 50], 31, [[0, 74], [2.5, 71]]], [[45, 52], 33, [[0, 69], [1.5, 67], [3, 64]]], [[40, 47], 28, [[0, 62], [2, 64]]]) };
export const WOOD = { bpm: 98, gain: 0.42, bars: bars([[40, 47], 28, [[0, 64], [1, 67], [1.5, 69], [3, 71]]], [[43, 50], 31, [[0, 74], [1.5, 71], [2.5, 69]]], [[38, 45], 26, [[0, 69], [1, 67], [2, 62]]], [[40, 47], 28, [[0, 64], [2.5, 59]]]) };
export const WOOD_BEAT = [1, 0, 0, 0.5, 0.7, 0, 0.4, 0];
