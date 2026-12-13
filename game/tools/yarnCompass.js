import { exits } from '../maze/walkableRoutes.js';

export function compass(r) {
  let i=r.cell;
  for(let k=0;k<4&&r.dist[i]>0;k++) {
    i=exits(r.board,i).find(n=>r.dist[n]===r.dist[i]-1);
    if(r.board.stars.has(i)&&!r.collected.has(i))break;
  }
  return i===r.cell?[]:[i];
}
