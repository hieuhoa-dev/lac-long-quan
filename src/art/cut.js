// Dao cắt giấy dùng chung: cắt phẳng ở chân thẻ (y = 0) và nhớ lại bản vẽ để trang sau mở nhanh.
import * as P2 from '../../vendor/papercraft/lib/paperkit-2d.js';
export const cut = (draw, o) => P2.drawnPiece((g, ink) => { g.save(); g.beginPath(); g.rect(-99, 0, 198, 99); g.clip(); draw(g, ink); g.restore(); }, o);
const all = new Map(); let n = 0;
/** Bọc một hàm vẽ: cùng tham số thì trả về cùng một nét cắt, kèm khoá để sân khấu dùng lại bản in. */
export const memo = (fn) => { const id = n++; return (...a) => { const k = id + JSON.stringify(a); let v = all.get(k); if (!v) { v = fn(...a); v[1].art = k; all.set(k, v); } return v; }; };
