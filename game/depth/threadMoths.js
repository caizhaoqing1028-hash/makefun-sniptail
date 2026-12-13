import { pathTo } from '../maze/walkableRoutes.js';
import { snipTail } from '../tail/growOrSpendYarn.js';

// Each island has two hunters. Their stride schedules, targets and bite
// sizes are fixed by the course, independent of frame rate and time.
export const hunters=[
  ['Mint',3,2,0],['Clover',2,3,1],
  ['Rose',3,4,1],['Silk',2,4,0],
  ['Ochre',2,4,2],['Ember',2,5,1],
  ['Rime',3,5,0],['Frost',2,5,2],
  ['Luna',2,6,1],['Eclipse',1,4,2],
  ['Ruby',2,6,0],['Monarch',1,6,1]
];

export function hatch(r) {
  const b=r.board;
  const kind=2*b.world+Number(b.index%30>=15);
  const [name,period,bite,lag]=hunters[kind];
  r.moth={kind,name,period,bite,lag,cell:b.start,next:[],cooldown:4,stolen:0};
}

export function chase(r) {
  const m=r.moth;
  if(m.cooldown>0)m.cooldown--;
  else if(m.next.length) m.cell=m.next.shift();
  if(!m.cooldown && m.cell===r.cell && r.cell!==r.board.exit) {
    const amount=snipTail(r,m.bite).length;
    m.stolen+=amount;
    if(amount)r.events.push({kind:'moth',amount,cell:r.cell});
    m.cooldown=4;
    m.next=[];
    return;
  }
  // Commit the two displayed moves. A dodge can leave the hunter behind.
  if(m.next.length<2&&m.cooldown===0) {
    const target=r.trail[Math.max(0,r.steps-m.lag)];
    let cell=m.next.at(-1)??m.cell;
    const lane=pathTo(r.board,cell,target);
    for(let k=m.next.length+1;k<=2;k++) {
      if(lane.length && (r.steps+k)%m.period===0)cell=lane.shift();
      m.next.push(cell);
    }
  }
}
