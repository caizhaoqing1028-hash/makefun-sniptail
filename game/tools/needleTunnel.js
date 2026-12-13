import { across } from '../maze/walkableRoutes.js';

export function needle(r) {
  const ends=[];
  for(let d=0;d<4;d++){
    let cell=r.cell,seams=0;
    for(let k=0;k<3&&cell>=0;k++){
      if(!(r.board.links[cell]&(1<<d)))seams++;
      cell=across(r.board,cell,d);
    }
    if(cell>=0&&seams>=2)ends.push(cell);
  }
  return ends;
}
