import assert from 'node:assert/strict';
import { newRun,perform,glide,points } from '../game/run/timedAndCountedRun.js';
import { quote,routes } from '../game/tools/yarnRoutes.js';
import { pathTo,exits } from '../game/maze/walkableRoutes.js';
import { verifyTape } from '../game/race/personalGhost.js';
import { hunters } from '../game/depth/threadMoths.js';
import { hazards } from '../game/depth/sidePathHazards.js';
import { reelOffer } from '../game/tools/reelBackToFork.js';

const wins=new Array(12).fill(0), triggers=new Set(), bites=new Set();
const examples=[];
let forecasts=0;
function step(r,a){
  const predicted=r.moth.next[0],before=r.moth.stolen;
  const trap=new Map(r.board.traps);
  assert(perform(r,a,r.steps*158));
  if(predicted!=null){
    assert.equal(r.moth.cell,predicted);
    forecasts++;
  }
  if(r.moth.stolen>before)bites.add(r.moth.kind);
  if(a!==18 && trap.has(r.cell)){
    assert(!r.board.traps.has(r.cell));
    triggers.add(trap.get(r.cell));
  }
}
function walk(r,goal){
  while(r.state==='playing'&&r.cell!==goal){
    const d=glide(r),w=r.board.w;
    step(r,d>=0?d:[1,w,-1,-w].indexOf(pathTo(r.board,r.cell,goal)[0]-r.cell));
  }
}
for(let id=0;id<180;id++){
  const r=newRun(id),b=r.board;
  for(const cell of b.traps.keys())walk(newRun(id),cell);
  const bait=newRun(id);
  for(let i=0;i<14&&bait.state==='playing';i++) {
    const dest=i%2?b.start:exits(b,b.start)[0];
    walk(bait,dest);
  }
  for(const cell of b.tour) {
    if(glide(r)<0){
      const offers=[...r.options.slice(0,8).filter(o=>o.ready).map(o=>({...o,action:o.d+(o.type==='snip'?4:8)})),
        {...reelOffer(r),action:12},...routes.map((_,k)=>quote(r,k))];
      for (const move of offers) {
        const index=move.action<8?0:move.action<12?1:move.action-10;
        if(!move.ready||wins[index]>=8)continue;
        const copy=structuredClone(r);
        assert(move.target!==r.cell&&b.mask[move.target]);
        const before=copy.spent;
        step(copy,move.action);
        assert.equal(copy.cell,move.target);
        assert(copy.spent-before>=move.cost && move.cost>0);
        if(move.action===18)assert(!copy.board.thorns.has(copy.cell)&&!copy.board.traps.has(copy.cell));
        walk(copy,b.exit);
        if(copy.state!=='won')continue;
        assert(verifyTape(id,copy.tape,points(copy)));
        if(!wins[index])examples[index]={id,step:r.steps+1,action:move.action,cost:move.cost,tape:copy.tape};
        wins[index]++;
      }
    }
    const d=[1,b.w,-1,-b.w].indexOf(cell-r.cell);
    step(r,d);
  }
  assert.equal(r.state,'won');
}
console.log({wins,forecasts,bites:[...bites].sort((a,b)=>a-b),triggers:[...triggers].sort((a,b)=>a-b)});
assert.equal(triggers.size,hazards.length);
assert.equal(bites.size,hunters.length);
assert(wins.every(n=>n>0));
if(process.argv.includes('--examples')){
  const {writeFileSync}=await import('node:fs');
  writeFileSync('.local/crown-tools.json',JSON.stringify(examples));
}
