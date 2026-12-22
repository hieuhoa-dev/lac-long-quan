// Thứ tự các trang của cuốn sách.
import { createChapter1Boss } from './ch1-boss.js';
import { createBeach1, createBeach2 } from './ch1-beach.js';
import { createFields, createDen, createFoxBoss } from './ch2.js';
import { createGrove, createNight, createWoodBoss } from './ch3.js';
import { createPrologue, createEnding } from './map.js';
import { T } from '../text/vi.js';
export const BOOK = [
  { id: 'mo', ch: 0, make: createPrologue },
  { id: 'ch1a', ch: 1, make: createBeach1 }, { id: 'ch1b', ch: 1, make: createBeach2 }, { id: 'ch1c', ch: 1, make: createChapter1Boss, end: { title: T.win, text: T.winText }, lose: [T.lose, T.loseText] },
  { id: 'ch2a', ch: 2, make: createFields }, { id: 'ch2b', ch: 2, make: createDen }, { id: 'ch2c', ch: 2, make: createFoxBoss, end: { title: T.ch2.win, text: T.ch2.winText }, lose: [T.ch2.lose, T.ch2.loseText] },
  { id: 'ch3a', ch: 3, make: createGrove }, { id: 'ch3b', ch: 3, make: createNight }, { id: 'ch3c', ch: 3, make: createWoodBoss, end: { title: T.ch3.win, text: T.ch3.winText }, lose: [T.ch3.lose, T.ch3.loseText] },
  { id: 'ket', ch: 4, make: createEnding, end: { title: T.end.win, text: T.end.text, note: T.end.note } },
];
