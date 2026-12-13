import { pathTo } from '../maze/walkableRoutes.js';

// Use the original maze. A snip later in the tape must not shorten par.
export function finishRace(run) {
  const b=run.board;
  const walk=b.stitch ? b.tour : pathTo({...b,links:b.original},b.start,b.exit);
  return {
    walk:[b.start,...walk], player:run.trail, reels:run.reels,
    moves:Math.max(walk.length,run.steps), margin:walk.length-run.steps
  };
}

// Both runners advance one action per beat. A reel follows every bend
// within its single beat. A leap flies straight to its recorded landing.
export function racePosition(trail, reels, move, point) {
  const i=Math.floor(move);
  if (i>=trail.length-1) return point(trail.at(-1));
  const leg=reels?.get(i) ?? [trail[i],trail[i+1]];
  const f=(move-i)*(leg.length-1);
  const k=Math.min(leg.length-2,Math.floor(f));
  const a=point(leg[k]), b=point(leg[k+1]);
  return a.map((v,axis)=>v+(b[axis]-v)*(f-k));
}
