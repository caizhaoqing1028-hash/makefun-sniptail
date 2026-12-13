export function buttonWarp(r) {
  for(let i=r.trail.length-2;i>=0;i--) {
    const n=r.trail[i];
    if(n!==r.cell&&(r.collected.has(n)||r.board.spools.has(n)))return [n];
  }
  return [];
}
