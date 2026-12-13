import { across,exits } from '../maze/walkableRoutes.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

export function blindEnd(run, i) {
  const b = run.board;
  return i !== b.exit && i !== b.start && !b.spools.has(i) && !b.stars.has(i)
    && exits(b, i).length === 1;
}

export function mistakeCost(board,cell) {
  return [0,1,2,3].some(d=>across(board,cell,d)<0) ? 4 : 2;
}

export function chargeMistake(run) {
  const { board, cell } = run;
  if (board.thorns.has(cell)) {
    const loss = snipTail(run, 4);
    run.torn += loss.length;
    run.events.push({ kind: 'thorn', cell, amount: loss.length });
    run.faults.push({move:run.steps,kind:'thorn',cost:loss.length});
    run.errors++;
  } else if (blindEnd(run, cell)) {
    const loss=mistakeCost(board,cell);
    run.penalty += loss;
    run.errors++;
    run.mistakes.set(cell,{ from:run.trail.at(-2), cost:(run.mistakes.get(cell)?.cost || 0)+loss });
    run.lastMistake = cell;
    run.faults.push({move:run.steps,kind:'dead',cost:loss});
    run.events.push({ kind: 'dead', cell, amount:loss });
  }
}
