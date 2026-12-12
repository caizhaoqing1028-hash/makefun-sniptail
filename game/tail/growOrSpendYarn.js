export const capacity = 24;
export const value = 100;

export function windTail(run, i, amount) {
  for (let j = 0; j < amount; j++) run.thread.push(i);
  if (run.thread.length > capacity) run.thread.splice(0, run.thread.length - capacity);
}

export function snipTail(run, amount) {
  const loss = run.thread.splice(0, amount);
  run.spent += loss.length;
  return loss;
}

export function freshStitch(run, cell, tool) {
  if (run.visited.has(cell)) return;
  if (!tool) windTail(run, cell, 1);
  run.visited.add(cell);
  if (run.board.spools.has(cell)) {
    const before = run.thread.length;
    windTail(run, cell, 5);
    run.events.push({ kind: 'spool', cell, amount: run.thread.length - before });
  }
  if (run.board.stars.has(cell)) {
    run.stars++;
    run.events.push({ kind: 'star', cell });
  }
}
