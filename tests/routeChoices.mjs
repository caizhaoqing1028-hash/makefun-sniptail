import assert from 'node:assert/strict';
import { newRun, glide, perform, points, left } from '../game/run/timedAndCountedRun.js';
import { exits, pathTo } from '../game/maze/walkableRoutes.js';
import { reelOffer } from '../game/tools/reelBackToFork.js';
import { bypass } from '../game/map/compareShortcuts.js';
import { verifyTape } from '../game/race/personalGhost.js';

const results={offers:0, traces:0, pulls:0, stars:0, blocked:0, replays:0};
const playable=new Set();

function step(r,target) {
  const d=[1,r.board.w,-1,-r.board.w].indexOf(target-r.cell);
  assert(d>=0 && d<4);
  assert(perform(r,d,r.steps*144));
}

function checkPrices(r) {
  for (const cut of r.options) {
    const plan=bypass(r,cut);
    results.offers++;
    if (!plan) {
      assert(!cut.ready || cut.warning || cut.saved<=0);
      continue;
    }
    results.traces++;
    assert.equal(plan.walk[0],r.cell);
    assert.equal(plan.take[0],r.cell);
    assert.equal(plan.walk.at(-1),plan.take.at(-1));
    assert.equal(plan.walkTotal,r.dist[r.cell]);
    assert.equal(plan.toolTotal,plan.take.length-1+r.dist[plan.join]);
    assert.equal(plan.walkTotal-plan.toolTotal,cut.saved);
    for (const [path,start] of [[plan.walk,1],[plan.take,2]]) {
      for(let i=start;i<path.length;i++) assert(exits(r.board,path[i-1]).includes(path[i]));
    }
  }
}

function checkReel(r) {
  const offer=reelOffer(r);
  if (!offer?.ready || glide(r)>=0) {
    const before=r.steps;
    assert(!perform(r,12,r.steps*144));
    assert.equal(r.steps,before);
    results.blocked++;
    return;
  }
  const clone=structuredClone(r);
  const path=clone.branch.slice().reverse();
  assert(perform(clone,12,r.steps*144));
  assert.equal(left(r)-left(clone),1);
  assert.equal(clone.thread.length,r.thread.length-offer.cost-(clone.moth.stolen-r.moth.stolen));
  assert.equal(clone.cell,offer.target);
  assert.equal(clone.cord.at(-1),clone.cell);
  assert.equal(clone.stars,r.stars);
  assert.equal(clone.penalty,r.penalty);
  assert(exits(r.board,clone.cell).length>=3);
  assert.deepEqual(clone.reels.get(r.steps),path);
  for (let j=1;j<path.length;j++) assert(exits(r.board,path[j]).includes(path[j-1]));
  assert(!reelOffer(clone));
  const route=pathTo(clone.board,clone.cell,clone.board.exit);
  if (route.length<=left(clone)&&!route.some(n=>clone.board.traps.has(n))) {
    for (const n of route) step(clone,n);
    assert(verifyTape(clone.board.id,clone.tape,points(clone)));
    results.replays++;
  }
  playable.add(r.board.id);
  results.pulls++;
  if (r.board.stars.has(r.cell)) results.stars++;
}

for(let id=0;id<180;id++) {
  const r=newRun(id);
  for (const cell of r.board.tour) {
    checkPrices(r);
    checkReel(r);
    step(r,cell);
  }
  assert.equal(r.state,'won');
  assert.equal(r.stars,3);
  assert(!reelOffer(r));
  assert(!perform(newRun(id),13,0));
}
console.log({ ...results, playable:playable.size });
