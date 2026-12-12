import assert from 'node:assert/strict';
import { newRun, perform, glide, left, points, medals } from '../game/run/timedAndCountedRun.js';
import { exits, pathTo } from '../game/maze/walkableRoutes.js';
import { verifyTape } from '../game/race/personalGhost.js';
import { exploredPercent } from '../game/map/fillAsYouExplore.js';
import { blindEnd } from '../game/depth/wrongTurnCost.js';
import { arrowPick } from '../game/atlas/difficultyLadder.js';

const seen = new Set();
const totals = {solved:0, sprint:0, ice:0, snips:0, leaps:0, dead:0, stars:0, cleanUnderPar:0};
const ids = Array.from({length:96},(_,i)=>i);
for(let n=0;n<365;n++) ids.push(new Date(Date.UTC(2026,11,12+n)).toISOString().slice(0,10));

function walk(r, target) {
  for(const i of pathTo(r.board,r.cell,target)) {
    const action = [1,r.board.w,-1,-r.board.w].indexOf(i-r.cell);
    assert(action>=0);
    if(glide(r)>=0) {
      totals.ice++;
      assert.equal(glide(r),action);
    }
    const before = exploredPercent(r);
    assert(perform(r,action,160*r.steps));
    assert(exploredPercent(r)>=before);
  }
}

for (const id of ids) {
  const r=newRun(id), b=r.board;
  assert.deepEqual(b,newRun(id).board);
  const signature=b.links.join('.');
  assert(!seen.has(signature),'duplicate '+id);
  seen.add(signature);
  assert(!b.walk.includes(-1));
  assert(b.walk[b.start] <= b.limit);
  assert.equal(b.stars.size,3);
  const collector=newRun(id);
  for (const cell of b.tour) walk(collector,cell);
  assert.equal(collector.stars,3);
  assert.equal(collector.state,'won');
  assert(verifyTape(id,collector.tape,points(collector)));
  for(let i=0;i<b.links.length;i++) {
    for(let j of exits(b,i)) assert(exits(b,j).includes(i));
  }
  if(typeof id==='number'){
    totals.stars+=b.stars.size;
    totals.sprint+=Number(b.sprint);
    for(let dir=0;dir<4;dir++) {
      const moved=arrowPick(id,dir);
      assert(moved>=0 && moved<96);
      assert.equal(arrowPick(moved,dir^2),id);
    }
    const end=Array.from(b.links.keys()).find(i=>blindEnd(r,i)&&pathTo(b,b.start,i).length<b.limit-2&&!pathTo(b,b.start,i).includes(b.exit));
    if(end!=null){
      const danger=newRun(id);
      walk(danger,end);
      assert.equal(danger.penalty,2);
      assert(danger.errors>0);
      assert.equal(danger.mistakes.get(end).cost,2);
      totals.dead++;
    }
    for (const kind of ['snip','leap']) {
      const q=newRun(id);
      for (const target of pathTo(b,b.start,b.exit)) {
        const offer=q.options.find(o=>o.ready&&o.type===kind&&o.saved>0);
        if (offer && glide(q)<0) {
          const at=q.cell, distance=q.dist[at], remaining=left(q);
          assert(perform(q,(kind==='snip'?4:8)+offer.d,q.steps*160));
          assert.equal(q.cell,offer.target);
          while (q.state==='playing' && glide(q)>=0) perform(q,glide(q),q.steps*160);
          assert.equal(q.cell,offer.landing);
          assert.equal(distance-q.dist[q.cell]-(remaining-left(q)),offer.saved);
          if(kind==='snip') {
            assert(exits(q.board,at).includes(q.cell));
            assert(exits(q.board,q.cell).includes(at));
          }
          totals[kind+'s']++;
          break;
        }
        walk(q,target);
      }
    }
    const sprint=newRun(id);
    const route=pathTo(b,b.start,b.exit);
    for(const target of route) {
      const clean=sprint.options.filter(o=>o.ready && !o.warning && o.saved>0
        && !pathTo(b,o.landing,b.exit).some(cell=>b.thorns.has(cell)));
      const offer=clean.find(o=>route.includes(o.landing)) ?? clean[0];
      if (offer && glide(sprint)<0) {
        assert(perform(sprint,(offer.type==='snip'?4:8)+offer.d,sprint.steps*160));
        while (glide(sprint)>=0) perform(sprint,glide(sprint),sprint.steps*160);
        walk(sprint,b.exit);
        break;
      }
      walk(sprint,target);
    }
    assert.equal(medals(sprint),3,'No clean shortcut on maze '+(id+1));
    totals.cleanUnderPar++;
  }
  walk(r,b.exit);
  assert.equal(r.state,'won');
  assert.equal(r.steps,b.par);
  assert(left(r)>0);
  assert.equal(r.penalty,0);
  assert(verifyTape(id,r.tape,points(r)));
  assert(!verifyTape(id,r.tape,points(r)+1));
  totals.solved++;
}
const lost=newRun(0);
const a=lost.cell, z=exits(lost.board,a)[0];
for(let n=0;n<lost.board.limit;n++) walk(lost,n%2?a:z);
assert.equal(lost.state,'lost');
assert(!perform(lost,0,20000));
assert.equal(newRun(0).steps,0);
const fork=newRun(8);
for (const tip of [2,34,69]) walk(fork,tip);
assert.equal(fork.trap.cell,71);
assert(fork.trap.leap);
const detour = structuredClone(fork);
assert(perform(detour,8+fork.trap.d,8000));
assert.equal(detour.penalty-fork.penalty,2);
const quote=fork.options[0];
const before=fork.dist[fork.cell];
assert(perform(fork,4+quote.d,8000));
assert.equal(before-1-fork.dist[fork.cell],quote.saved);
assert.equal(quote.cost,6);
assert.equal(quote.saved,12);
console.log(totals, 'Unique mazes:',seen.size);
