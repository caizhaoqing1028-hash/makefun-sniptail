import { distances, exits } from '../maze/walkableRoutes.js';

export function stitchId(index,challenge) {
  return challenge ? 'stitch.'+index : index;
}

export function starOrder(board) {
  return [...new Set(board.tour.filter(i=>board.stars.has(i)))];
}

export function prepareGoals(run) {
  const b=run.board;
  run.goal=b.exit;
  run.collected=new Set();
  if (!b.stitch) return;
  // Use the first encounter order on the verified walk, including incidental
  // pickups. This walk is the actual no-tool solution for this challenge.
  b.order=starOrder(b);
  b.limit=b.par=b.tour.length;
  // Keep a clean walk possible. Put any thorns on the required tour onto
  // optional lanes instead, keeping junctions, pickups and ice unblocked.
  const safe=new Set([b.start,...b.tour]);
  const free=Array.from(b.links.keys()).filter(i=>!safe.has(i) && exits(b,i).length===2
    && !b.ice.has(i) && !b.spools.has(i) && !b.thorns.has(i));
  for (const i of [...b.thorns]) {
    if (!safe.has(i)) continue;
    b.thorns.delete(i);
    if (free.length) b.thorns.add(free.pop());
  }
  run.goal=b.order[0];
  run.dist=distances(b,run.goal);
}

export function takeStar(run) {
  const {cell,board:b}=run;
  if (b.stitch && cell===b.exit && run.stars<3) {
    run.events.push({kind:'locked',cell,next:run.stars+1});
  }
  if (!b.stars.has(cell) || run.collected.has(cell)) return;
  if (b.stitch && cell!==run.goal) {
    run.events.push({kind:'order',cell,next:run.stars+1});
    return;
  }
  run.collected.add(cell);
  run.stars++;
  run.events.push({kind:'star',cell,slot:run.stars-1});
  if (!b.stitch) return;
  run.goal=b.order[run.stars] ?? b.exit;
  run.dist=distances(b,run.goal);
  if (run.goal===b.exit) run.events.push({kind:'unlock',cell:b.exit});
}

export function goalName(run) {
  return run.goal===run.board.exit ? 'EXIT' : 'STAR '+(run.stars+1);
}
