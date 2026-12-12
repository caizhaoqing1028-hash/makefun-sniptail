import { newRun, perform, points } from '../run/timedAndCountedRun.js';

export function ghostFrame(tape, ms) {
  let n = 0;
  while (n < tape.length && tape[n][0] <= ms) n++;
  return n;
}

function reproduce(id, tape, expected) {
  if (!Array.isArray(tape) || !tape.length || tape.length>1000) return false;
  const copy = newRun(id);
  for (const row of tape) {
    if (!Array.isArray(row) || row.length!==3) return false;
    const [ms, action, to] = row;
    if (!Number.isSafeInteger(ms) || ms < copy.elapsed
        || !perform(copy, action, ms) || copy.cell !== to) return false;
  }
  return copy.state === 'won' && points(copy) === expected ? copy : null;
}

export function verifyTape(id,tape,expected) {
  return Boolean(reproduce(id,tape,expected));
}

export function rivalRun(id,record) {
  if (!record) return null;
  const proof=reproduce(id,record.tape,record.score);
  if (!proof) return null;
  const splits=new Map();
  let goal=0;
  for (const [at,,cell] of proof.tape) {
    if (proof.board.stitch && cell===proof.board.order[goal]) goal++;
    const key=cell+goal*proof.board.links.length;
    if (!splits.has(key)) splits.set(key,at);
  }
  return { ...record, splits, reels:proof.reels };
}

export function split(run, ghost) {
  const goal=run.board.stitch ? run.stars : 0;
  const reached=ghost?.splits.get(run.cell+goal*run.board.links.length);
  return reached==null ? null : run.elapsed-reached;
}
