import { across, distances, openSeam, edgeId, slideDirection } from '../maze/walkableRoutes.js';
import { blindEnd,mistakeCost } from '../depth/wrongTurnCost.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

export function compareCuts(run) {
  const b = run.board;
  const from = run.cell;
  const cuts = [];
  for (let d = 0; d < 4; d++) {
    const near = across(b, from, d);
    if (near === -1) {
      const bank=b.world>=4 ? across(b,from,d,2) : -1;
      if (bank>=0) cuts.push({type:'leap',target:bank,d,cost:7,rebate:3,gap:true});
      continue;
    }
    const blocked = !(b.links[from] & (1 << d));
    if (blocked) {
      const gold = b.gold.has(edgeId(from, near));
      cuts.push({ type: 'snip', target: near, d, cost: gold ? 9 : 6, gold });
    }
    const far = across(b, near, d);
    if (far === -1) continue;
    const second = !(b.links[near] & (1 << d));
    if (blocked || second || b.thorns.has(near)) {
      const rebate = b.world >= 4 && blocked && second ? 3 : 0;
      cuts.push({ type: 'leap', target: far, d, cost: 10 - rebate, rebate });
    }
  }
  for (const c of cuts) {
    let landing = c.target, steps = 1;
    // A freshly cut side entrance breaks a straight ice lane. A leap does not.
    if (c.type === 'leap') {
      while (slideDirection(b,landing,c.d)>=0) {
        landing = across(b,landing,c.d);
        steps++;
      }
    }
    const trap = c.type === 'leap' && blindEnd(run,landing);
    c.warning = trap ? 'DEAD END' : b.thorns.has(landing) ? 'THORNS' : b.traps.has(landing)?'SNAG':'';
    const walkAfter = c.type==='snip' ? Math.min(run.dist[from]+1,run.dist[landing]) : run.dist[landing];
    c.saved = run.dist[from] - walkAfter - steps - (trap ? mistakeCost(b,landing) : 0);
    c.landing = landing;
    c.ready = run.thread.length >= c.cost;
    const star = b.stars.has(landing) && !run.collected.has(landing) && (!b.stitch || landing===run.goal);
    c.rank = c.saved * 120 - c.cost * 100 - (c.warning ? 400 : 0) + (star ? 1200 : 0);
  }
  return cuts.sort((a, b) => Number(b.ready) - Number(a.ready) || b.rank - a.rank);
}

export function cutRoute(run, c) {
  if (!c?.ready) return false;
  const lost = snipTail(run, c.cost);
  if (c.type === 'snip') {
    openSeam(run.board, run.cell, c.d);
    run.dist = distances(run.board, run.goal);
    run.doors.push([run.cell, c.target]);
  }
  run.events.push({ kind: c.type, cell: c.target, from: run.cell, saved: c.saved, cost: lost.length, gap:!!c.gap });
  run.cuts++;
  run.saved += c.saved;
  return true;
}
