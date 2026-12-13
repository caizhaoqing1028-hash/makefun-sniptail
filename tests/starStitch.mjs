import assert from 'node:assert/strict';
import { newRun, perform, glide, medals, points, left } from '../game/run/timedAndCountedRun.js';
import { pathTo } from '../game/maze/walkableRoutes.js';
import { stitchId } from '../game/depth/starStitch.js';
import { verifyTape } from '../game/race/personalGhost.js';
import { reelOffer } from '../game/tools/reelBackToFork.js';
import { bypass } from '../game/map/compareShortcuts.js';

function walk(r,next) {
  const d=[1,r.board.w,-1,-r.board.w].indexOf(next-r.cell);
  return perform(r,d,r.steps*120);
}

// Try a single risk-free shortcut and then walk to the remaining goals.
// This is a test of reachability, not a player hint or saved run.
function improve(r) {
  if (glide(r)>=0) return false;
  const actions=r.options.filter(c=>bypass(r,c)).map(c=>(c.type==='snip'?4:8)+c.d);
  if (reelOffer(r)?.ready) actions.push(12);
  for (const action of actions) {
    const test=structuredClone(r);
    assert(perform(test,action,test.steps*120));
    while (test.state==='playing' && !test.errors) {
      const slide=glide(test);
      if (slide>=0) assert(perform(test,slide,test.steps*120));
      else {
        const leg=pathTo(test.board,test.cell,test.goal);
        for (const n of leg) {
          if (test.state!=='playing' || test.errors) break;
          assert(walk(test,n));
        }
      }
    }
    if (medals(test)===3) {
      assert(verifyTape(test.board.id,test.tape,points(test)));
      return true;
    }
  }
  return false;
}

let perfect=0,locked=0,wrongOrder=0;
for(let i=0;i<180;i++) {
  const r=newRun(stitchId(i,true)), b=r.board;
  const mode=newRun(i);
  assert.deepEqual(b.links,mode.board.links);
  assert.equal(b.order.length,3);
  assert.equal(b.limit,b.tour.length);
  const gate=newRun(b.id);
  for(const next of pathTo(b,b.start,b.exit)) walk(gate,next);
  if(gate.stars<3) {
    assert.notEqual(gate.state,'won');
    assert(gate.events.some(e=>e.kind==='locked'));
    locked++;
  }
  const scout=newRun(b.id);
  for (const n of pathTo(b,b.start,b.order[2])) {
    if (scout.state!=='playing') break;
    walk(scout,n);
  }
  if (scout.cell===b.order[2] && scout.stars<3) {
    assert(!scout.collected.has(b.order[2]));
    assert(scout.events.some(e=>e.kind==='order'));
    wrongOrder++;
  }
  let improved=false;
  for (const n of b.tour) {
    if (!improved && improve(r)) improved=true;
    assert(walk(r,n));
  }
  assert.equal(r.state,'won');
  assert.equal(r.stars,3);
  assert.equal(left(r),0);
  assert.equal(r.errors,0);
  assert.equal(r.events.filter(e=>e.kind==='unlock').length,1);
  assert(verifyTape(b.id,r.tape,points(r)));
  assert(improved,'Missing clean shortcut on Star Stitch '+(i+1));
  perfect++;
}
console.log({tours:180,perfect,locked,wrongOrder});
