import { exits, across } from '../maze/walkableRoutes.js';

function downhill(run,start) {
  const steps=[start];
  while(run.dist[start]>0) {
    start=exits(run.board,start).find(n=>run.dist[n]===run.dist[start]-1);
    steps.push(start);
  }
  return steps;
}

// Stop both traces as soon as the routes meet again. The remaining maze
// is still the player's to solve. Counts include forced steps on ice.
export function bypass(run,cut) {
  if (!cut?.ready || cut.saved<=0 || cut.warning) return null;
  const walk=downhill(run,run.cell);
  const take=[run.cell,cut.target];
  while (take.at(-1)!==cut.landing) {
    take.push(across(run.board,take.at(-1),cut.d));
  }
  take.push(...downhill(run,cut.landing).slice(1));
  const walkTotal=walk.length-1, toolTotal=take.length-1;
  while (take.length>2 && walk.length>2 && take.at(-2)===walk.at(-2)) {
    take.pop();
    walk.pop();
  }
  return { walk,take,walkTotal,toolTotal,join:take.at(-1) };
}
