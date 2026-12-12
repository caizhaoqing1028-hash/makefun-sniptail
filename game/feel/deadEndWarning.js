import { blindEnd } from '../depth/wrongTurnCost.js';
import { exits } from '../maze/walkableRoutes.js';

// Read the next visible lane up to its first junction. A blind leap is a
// separate danger even when its landing is not reachable on foot from here.
export function nearTrap(run) {
  const { board, cell } = run;
  for (const first of exits(board,cell)) {
    let prev = cell, here = first;
    for (let n=1;n<=3 && run.seen.has(here);n++) {
      if (blindEnd(run,here) && !run.mistakes.has(here)) return { cell:here, steps:n, leap:false };
      const lanes = exits(board,here).filter(next => next!==prev);
      if (lanes.length!==1 || here===board.exit) break;
      prev = here;
      here = lanes[0];
    }
  }
  const unsafe = run.options.find(o=>o.ready && o.warning==='DEAD END' && run.seen.has(o.landing));
  return unsafe ? { cell:unsafe.landing, leap:true, d:unsafe.d } : null;
}
