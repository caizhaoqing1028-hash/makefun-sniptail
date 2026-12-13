import { points, medals } from '../run/timedAndCountedRun.js';
import { verifyTape } from '../race/personalGhost.js';

const key = id => 'sniptail.islands.v1.' + id;
const cache = new Map();

export function best(id) {
  if (cache.has(id)) return cache.get(id);
  try {
    const data = JSON.parse(localStorage.getItem(key(id)));
    const validCount=n=>Number.isInteger(n) && n>=0 && n<=3;
    if (data && validCount(data.medals) && validCount(data.stars) &&
        Array.isArray(data.tape) && data.tape.length <= 1000 &&
        data.time === data.tape.at(-1)?.[0] && verifyTape(id, data.tape, data.score)) {
      cache.set(id, data);
      return data;
    }
  } catch { /* An unreadable record cannot become a rival. */ }
  cache.set(id, null);
  return null;
}

export function finish(run) {
  if (run.state !== 'won' || !verifyTape(run.board.id, run.tape, points(run))) return;
  const old = best(run.board.id);
  const pb = !old || points(run) > old.score;
  const data = pb ? { tape: run.tape, score: points(run), time: run.elapsed } : { ...old };
  data.medals = Math.max(medals(run), old?.medals || 0);
  data.stars = Math.max(run.stars, old?.stars || 0);
  cache.set(run.board.id, data);
  let saved = true;
  try { localStorage.setItem(key(run.board.id), JSON.stringify(data)); }
  catch { saved = false; }
  return { pb, saved, data };
}
