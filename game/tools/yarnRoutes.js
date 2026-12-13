import { knot } from './knotBridge.js';
import { lift } from './spoolLift.js';
import { needle } from './needleTunnel.js';
import { buttonWarp } from './buttonWarp.js';
import { cloud } from './cloudJump.js';
import { patch } from './patchThorns.js';
import { compass } from './yarnCompass.js';
import { bobbin } from './bobbinDash.js';
import { lasso } from './starLasso.js';
import { snipTail } from '../tail/growOrSpendYarn.js';
import { blindEnd,mistakeCost } from '../depth/wrongTurnCost.js';

export const routes=[
  ['Knot',6,knot,'Bridge a gap up to three tiles wide'],
  ['Lift',12,lift,'Ride to an unused spool and take its yarn'],
  ['Needle',9,needle,'Pierce two or more walls in a three-tile line'],
  ['Button',4,buttonWarp,'Return to your last star or spool'],
  ['Cloud',5,cloud,'Hop diagonally over a corner'],
  ['Patch',3,patch,'Land on a nearby trap or thorn and mend it'],
  ['Compass',6,compass,'Follow the shortest walk up to four tiles'],
  ['Bobbin',4,bobbin,'Roll along a straight lane up to seven tiles'],
  ['Lasso',10,lasso,'Pull yourself to a star within four tiles']
];
export function quote(r,index) {
  const [name,cost,find,help]=routes[index];
  const target=find(r).sort((a,b)=>r.dist[a]-r.dist[b])[0];
  const ready=target!=null && r.thread.length>=cost;
  return {name,cost,help,target,ready,action:13+index};
}

export function useRoute(r,action) {
  const tool=quote(r,action-13);
  if(!tool.ready)return null;
  const {target,name,cost}=tool;
  snipTail(r,cost);
  if(name==='Patch') {
    r.board.thorns.delete(target);
    r.board.traps.delete(target);
  }
  const saved=r.dist[r.cell]-r.dist[target]-1-(blindEnd(r,target)?mistakeCost(r.board,target):0);
  r.events.push({kind:'tool',cell:target,name,cost,saved,from:r.cell});
  return target;
}
