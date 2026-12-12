import { newRun, perform, points } from '../run/timedAndCountedRun.js';

export function ghostFrame(tape, ms) {
  let n = 0;
  while (n < tape.length && tape[n][0] <= ms) n++;
  return n;
}

export function verifyTape(id, tape, expected) {
  const copy = newRun(id);
  for (const [ms, action, to] of tape) {
    if (!Number.isSafeInteger(ms) || ms < copy.elapsed || !Number.isInteger(action)
        || action < 0 || action > 11 || !perform(copy, action, ms) || copy.cell !== to) return false;
  }
  return copy.state === 'won' && points(copy) === expected;
}

export function split(run, ghost) {
  const reached = ghost?.tape.find(row => row[2] === run.cell);
  if (!reached) return null;
  return run.elapsed - reached[0];
}
