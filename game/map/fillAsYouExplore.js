import { exits } from '../maze/walkableRoutes.js';

export function reveal(run, center) {
  const { board, seen } = run;
  const { w, h } = board;
  const dusk=board.world===4;
  const radius=dusk?1+run.stars:1;
  const x = center % w, y = Math.floor(center / w);
  for (let row = Math.max(0, y - radius); row <= Math.min(h - 1, y + radius); row++) {
    for (let col = Math.max(0, x - radius); col <= Math.min(w - 1, x + radius); col++) {
      const i=row*w+col;
      if (board.mask[i] && (!dusk || !run.stars && Math.abs(x-col)+Math.abs(y-row)<=1 ||
          run.stars && Math.hypot(x-col,y-row)<=radius+.5)) seen.add(i);
    }
  }
  if(dusk && !run.stars) return;
  for (const near of exits(board, center)) {
    for (const i of exits(board, near)) seen.add(i);
  }
}

export function exploredPercent(run) {
  return Math.floor(100 * run.seen.size / run.board.area);
}
