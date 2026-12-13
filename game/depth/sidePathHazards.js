import { pathTo,exits } from '../maze/walkableRoutes.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

// Three one-use snags per biome. Avoid them, spend yarn to patch the
// landing, or pay the displayed price for crossing their branch.
export const hazards=[
  ['Burr',()=>[0,2]], ['Mud',()=>[1,0]], ['Briar',r=>[0,r.thread.length>12?4:1]],
  ['Rose hook',()=>[0,5]], ['Petal bog',r=>[1,r.stars?0:2]], ['Sap',r=>[r.steps%2?1:2,0]],
  ['Tar',()=>[2,1]], ['Gold toll',r=>[0,r.cuts?6:2]], ['Quicksand',r=>[r.thread.length>10?3:1,0]],
  ['Sleet',()=>[1,3]], ['Snowdrift',r=>[r.thread.length<6?2:1,1]], ['Black ice',r=>[0,r.tape.at(-1)?.[1]>=4?2:5]],
  ['Eclipse',r=>[0,6-r.stars]], ['Wisp',r=>[r.stars?1:3,1]], ['Night web',()=>[2,3]],
  ['Tollgate',r=>[Math.max(0,3-r.stars),2]], ['Razor vine',r=>[0,Math.ceil(r.thread.length/2)]], ['Crown tax',()=>[3,3]]
];

export function setHazards(b) {
  b.traps=new Map();
  const clear=new Set([b.start,...b.tour,...pathTo(b,b.start,b.exit)]);
  const cells=Array.from(b.mask.keys()).filter(i=>b.mask[i]&&!clear.has(i)&&
    !b.thorns.has(i)&&!b.ice.has(i)&&!b.spools.has(i)&&exits(b,i).length===2);
  for(let j=0;j<3&&cells.length;j++) {
    const slot=(b.seed+17*j)%cells.length;
    b.traps.set(cells.splice(slot,1)[0],3*b.world+j);
  }
}

export function snag(r) {
  const index=r.board.traps.get(r.cell);
  if(index==null)return;
  r.board.traps.delete(r.cell);
  const [name,price]=hazards[index];
  const [steps,yarn]=price(r);
  const torn=snipTail(r,yarn).length;
  r.torn+=torn;
  r.penalty+=steps;
  if(!steps&&!torn)return;
  r.errors++;
  r.events.push({kind:'snag',cell:r.cell,name,steps,torn});
  r.faults.push({move:r.steps,kind:'snag',steps,torn,cost:torn});
}
