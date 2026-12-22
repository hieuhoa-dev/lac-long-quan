// Lớp chữ bằng HTML: mặt trời đồng (máu), khối sắt, lời kể, các tờ giấy bìa / dừng / kết.
import { T } from '../text/vi.js';
const $ = (s, r = document) => r.querySelector(s);
const sun = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="ray" d="M20 1l4 8 8-4-1 9 8 2-6 6 6 6-9 1 1 9-8-4-3 5-3-5-8 4 1-9-9-1 6-6-6-6 8-2-1-9 8 4z"/><circle cx="20" cy="20" r="8.5" class="disc"/><path class="star" d="M20 13l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></svg>';
const lump = '<svg viewBox="0 0 40 34" aria-hidden="true"><path class="body" d="M4 28L9 9l13-7 12 8 3 16-9 7H12z"/><path class="face" d="M10 11l12-6 8 8-9 6z"/></svg>';
const I = (body, face, vb = '0 0 40 40') => `<svg viewBox="${vb}" aria-hidden="true">${body.split('|').map((d) => `<path class="body" d="${d}"/>`).join('')}${face.split('|').map((d) => `<path class="face" d="${d}"/>`).join('')}</svg>`;
const ICONS = { lump,
  coal: I('M5 33L8 14l10-9 14 5 4 14-7 10z', 'M12 15l9-6 8 6-9 6z'), log: I('M3 14h27a7 9 0 0 1 0 18H3z', 'M30 16a5 7 0 1 0 .1 0z'),
  hammer: I('M17 18h6v20h-6z|M6 4h28v14H6z', 'M9 7h22v4H9z'), person: I('M20 2a8 8 0 1 0 .1 0z|M7 38c0-26 26-26 26 0z', 'M14 28h12v4H14z'),
  fox: I('M4 4l10 8h12L36 4l-2 20-14 14L6 24z', 'M20 36l-7-9h14z|M11 19l6 3-5 2z|M29 19l-6 3 5 2z'), gate: I('M4 6h32v30H4z', 'M9 11h5v21H9z|M18 11h5v21h-5z|M27 11h5v21h-5z'),
  torch: I('M17 20h6v19h-6z|M20 1c10 9 9 18 0 19-9-1-10-10 0-19z', 'M20 9c4 5 3 9 0 9s-4-4 0-9z'), drum: I('M4 8h32l-5 12 5 16H4l5-16z', 'M7 5h26v6H7z') };
export function createHud(input) {
  const el = { hud: $('#hud'), hearts: $('#hearts'), irons: $('#irons'), say: $('#say'), story: $('#story'), sheet: $('#sheet'), boss: $('#boss'), touch: $('#touch'), use: $('#touch [data-act=attack]') };
  let left = 0, storyDone = true, sayT = '';
  el.hearts.innerHTML = Array(5).fill(`<li>${sun}</li>`).join(''); let label = '', max = 0, bannerT = 0;
  $('#touch [data-act=dash]').textContent = T.dash;
  const H = {
    /** Đặt tên trùm hoặc mục tiêu của trang, loại biểu tượng và số ô. */
    setup({ name = '', icon = 'lump', max: m = 0, label: l = name } = {}) { max = m; label = l; $('#bossname').textContent = name; el.irons.innerHTML = Array(m).fill(`<li>${ICONS[icon]}</li>`).join(''); el.irons.hidden = !m; },
    calm(v) { el.hearts.hidden = v; },
    name(s) { const b = $('#bossname'); if (b.textContent !== s) b.textContent = s; },
    banner(k, t) { if (!t) return; const b = $('#banner'); $('span', b).textContent = k || ''; $('strong', b).textContent = t; b.classList.add('on'); bannerT = 2.6; },
    show(v) { el.hud.hidden = !v; if (!v) { el.boss.classList.remove('on'); el.say.classList.remove('on'); el.story.classList.remove('on'); $('#banner').classList.remove('on'); } }, bossName(v) { el.boss.classList.toggle('on', v); },
    hearts(n, m) { el.hearts.setAttribute('aria-label', `Sức: ${n} trên ${m}`); [...el.hearts.children].forEach((c, i) => c.classList.toggle('off', i >= n)); },
    irons(n) { el.irons.setAttribute('aria-label', `${label}: ${n} trên ${max}`); [...el.irons.children].forEach((c, i) => c.classList.toggle('on', i < n)); },
    say(s, sec) { left = sec; if (s !== sayT) { sayT = s; if (s) el.say.firstElementChild.textContent = s; } el.say.classList.toggle('on', !!s); },
    near(v) { const s = v ? T.use : T.attack; if (el.use.textContent !== s) el.use.textContent = s; },
    /** Một câu truyện: trả về điều kiện chờ người chơi bấm tiếp. */
    story(s) { storyDone = false; $('p', el.story).textContent = s; $('button', el.story).textContent = T.next; el.story.classList.add('on'); $('button', el.story).focus({ preventScroll: true }); input.clear(); return () => { if (input.take('next') || input.take('attack') || input.take('use')) turnPage(); return storyDone; }; },
    update(dt) { if (bannerT > 0 && (bannerT -= dt) <= 0) $('#banner').classList.remove('on'); if (left > 0 && left < 90 && (left -= dt) <= 0) { sayT = ''; el.say.classList.remove('on'); } },
    /** Tờ giấy trượt lên: bìa, tạm dừng, thua, thắng. */
    sheet({ kind = '', kicker = '', title, text, note = '', keys = false, actions }) {
      el.sheet.className = kind; const card = $('.card', el.sheet);
      card.innerHTML = `${kicker ? `<p class="kicker"></p>` : ''}<h1></h1><p class="text"></p>${keys ? `<dl>${T.keys.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}<div class="acts"></div>${note ? '<p class="note"></p>' : ''}`;
      if (kicker) $('.kicker', card).textContent = kicker; $('h1', card).textContent = title; $('.text', card).textContent = text; if (note) $('.note', card).textContent = note;
      for (const [i, [label, fn]] of actions.entries()) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; if (i) b.className = 'quiet'; b.addEventListener('click', () => fn(b)); $('.acts', card).append(b); }
      requestAnimationFrame(() => { el.sheet.classList.add('on'); $('button', card).focus({ preventScroll: true }); });
    },
    closeSheet() { el.sheet.classList.remove('on'); document.activeElement?.blur?.(); }, get sheetOpen() { return el.sheet.classList.contains('on'); },
  };
  function turnPage() { storyDone = true; el.story.classList.remove('on'); document.activeElement?.blur?.(); }
  $('button', el.story).addEventListener('click', turnPage);
  return H;
}
