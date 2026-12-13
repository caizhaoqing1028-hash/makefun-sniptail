import { across } from '../maze/walkableRoutes.js';

export function knot(r) {
  const banks=[];
  for(let d=0;d<4;d++) {
    if(across(r.board,r.cell,d)>=0)continue;
    for(let k=2;k<=4;k++) {
      const n=across(r.board,r.cell,d,k);
      if(n>=0){banks.push(n);break}
    }
  }
  return banks;
}
