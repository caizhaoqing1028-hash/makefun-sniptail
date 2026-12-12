import { exits } from '../maze/walkableRoutes.js';

export function reveal(run, center) {
  const { board, seen } = run;
  const { w, h } = board;
  const x = center % w, y = Math.floor(center / w);
  for (let row = Math.max(0, y - 1); row <= Math.min(h - 1, y + 1); row++) {
    for (let col = Math.max(0, x - 1); col <= Math.min(w - 1, x + 1); col++) {
      seen.add(row * w + col);
    }
  }
  for (const near of exits(board, center)) {
    for (const i of exits(board, near)) seen.add(i);
  }
}

export function exploredPercent(run) {
  return Math.floor(100 * run.seen.size / run.board.links.length);
}
