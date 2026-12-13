import { across } from '../maze/walkableRoutes.js';

export function bobbin(r) {
  const ends=[];
  for(let d=0;d<4;d++){
    let n=r.cell,k=0;
    while(k<7 && r.board.links[n]&(1<<d)){
      n=across(r.board,n,d);
      k++;
      if(n===r.goal)break;
    }
    if(k>=3)ends.push(n);
  }
  return ends;
}
