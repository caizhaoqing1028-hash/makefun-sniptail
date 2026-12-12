import { exits } from '../maze/walkableRoutes.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

// Keep just the thread between Pip and the last junction. Turning back on
// foot unwinds a segment. A cut, leap or new junction starts a fresh branch.
export function markBranch(run, action) {
  const { board, cell, branch } = run;
  const fork = exits(board,cell).length >= 3;
  if (fork || action >= 4 || cell === board.exit) {
    run.branch = fork ? [cell] : [];
    run.knotIndex = run.cord.length - 1;
  } else if (branch.length) {
    if (cell === branch.at(-2)) branch.pop();
    else branch.push(cell);
  }
}

export function reelOffer(run) {
  const cost = run.branch.length - 1;
  if (cost < 2 || run.state !== 'playing') return null;
  return {
    cost, target:run.branch[0], saved:cost-1,
    ready:run.thread.length >= cost
  };
}

export function pullToFork(run) {
  const offer = reelOffer(run);
  if (!offer?.ready) return null;
  const path = run.branch.slice().reverse();
  snipTail(run,offer.cost);
  run.reels.set(run.steps,path);
  run.events.push({kind:'reel', cell:offer.target, path, cost:offer.cost, saved:offer.saved});
  return offer.target;
}
