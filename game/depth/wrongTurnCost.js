import { exits } from '../maze/walkableRoutes.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

export function blindEnd(run, i) {
  const b = run.board;
  return i !== b.exit && i !== b.start && !b.spools.has(i) && !b.stars.has(i)
    && exits(b, i).length === 1;
}

export function chargeMistake(run) {
  const { board, cell } = run;
  if (board.thorns.has(cell)) {
    const loss = snipTail(run, 4);
    run.torn += loss.length;
    run.events.push({ kind: 'thorn', cell, amount: loss.length });
    run.errors++;
  } else if (blindEnd(run, cell)) {
    run.penalty += 2;
    run.errors++;
    run.mistakes.set(cell,{ from:run.trail.at(-2), cost:(run.mistakes.get(cell)?.cost || 0)+2 });
    run.lastMistake = cell;
    run.events.push({ kind: 'dead', cell, amount: 2 });
  }
}
