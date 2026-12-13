import assert from 'node:assert/strict';
import { newRun, perform, glide, left, points, medals } from '../game/run/timedAndCountedRun.js';
import { exits, pathTo } from '../game/maze/walkableRoutes.js';
import { verifyTape } from '../game/race/personalGhost.js';
import { exploredPercent } from '../game/map/fillAsYouExplore.js';
import { blindEnd,mistakeCost } from '../game/depth/wrongTurnCost.js';
import { geometry } from '../game/maze/boardGeometry.js';
import { finishRace } from '../game/race/raceTheWalk.js';
import { arrowPick } from '../game/atlas/difficultyLadder.js';

const seen = new Set();
let lastPar=0, warned=0, cliffs=0, normal=0, islandGaps=0, projections=0;
const islands=new Set();
const totals = {solved:0, sprint:0, ice:0, snips:0, leaps:0, dead:0, stars:0, cleanUnderPar:0};
const ids = Array.from({length:180},(_,i)=>i);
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
  assert.equal(b.area,b.mask.reduce((n,land)=>n+land,0));
  assert(b.area<b.links.length);
  assert(b.walk.every((d,i)=>(d>=0)===Boolean(b.mask[i])));
  assert(b.walk[b.start] <= b.limit);
  assert.equal(b.stars.size,3);
  for(const scenic of [false,true]){
    const geo=geometry(b,scenic);
    for (let i=0;i<b.mask.length;i++) {
      assert.equal(geo.hit(...geo.point(i)),b.mask[i]?i:-1);
      projections++;
    }
  }
  const collector=newRun(id);
  for (const cell of b.tour) walk(collector,cell);
  assert.equal(collector.stars,3);
  assert.equal(collector.state,'won');
  assert(verifyTape(id,collector.tape,points(collector)));
  for(let i=0;i<b.links.length;i++) {
    for(let j of exits(b,i)) assert(exits(b,j).includes(i));
  }
  if(typeof id==='number'){
    islands.add(b.shape);
    assert(b.par>=lastPar,'walk par fell at '+(id+1));
    lastPar=b.par;
    totals.stars+=b.stars.size;
    totals.sprint+=Number(b.sprint);
    for(let dir=0;dir<4;dir++) {
      const moved=arrowPick(id,dir);
      assert(moved>=0 && moved<180);
      assert.equal(arrowPick(moved,dir^2),id);
    }
    const end=Array.from(b.links.keys()).find(i=>blindEnd(r,i)&&pathTo(b,b.start,i).length<b.limit-2&&!pathTo(b,b.start,i).includes(b.exit));
    if(end!=null){
      const danger=newRun(id);
      walk(danger,end);
      const loss=mistakeCost(b,end);
      if (loss===4)cliffs++;else normal++;
      assert.equal(danger.penalty,loss+danger.faults.reduce((n,f)=>n+(f.steps||0),0));
      assert(danger.errors>0);
      assert.equal(danger.mistakes.get(end).cost,loss);
      totals.dead++;
    }
    for (const kind of ['snip','leap']) {
      const q=newRun(id);
      for (const target of pathTo(b,b.start,b.exit)) {
        if (glide(q)<0 && q.trap?.leap) {
          const probe=structuredClone(q);
          const start=probe.penalty;
          assert(perform(probe,8+q.trap.d,q.steps*160));
          while(glide(probe)>=0)assert(perform(probe,glide(probe),probe.steps*160));
          assert.equal(probe.cell,q.trap.cell);
          assert.equal(probe.penalty-start,mistakeCost(b,q.trap.cell));
          warned++;
        }
        const offer=q.options.find(o=>o.ready&&o.type===kind&&o.saved>0&&!o.warning);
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
      for(const opt of sprint.options.filter(c=>c.gap && c.ready && glide(sprint)<0)){
        assert(b.world>=4);
        assert.equal(opt.cost,7);
        const copy=structuredClone(sprint);
        assert(perform(copy,8+opt.d,copy.steps*160));
        assert(copy.board.mask[copy.cell]);
        islandGaps++;
      }
      const clean=sprint.options.filter(o=>o.ready && !o.warning && o.saved>0
        && !pathTo(b,o.landing,b.exit).some(cell=>b.thorns.has(cell)||b.traps.has(cell)));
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
    const race=finishRace(sprint);
    assert.deepEqual(race.walk,[b.start,...route]);
    assert.equal(race.margin,b.par-sprint.steps);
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
assert.equal(islands.size,8);
assert.equal(lastPar,95);
assert(cliffs && normal && warned && islandGaps);
console.log({cliffs,normal,warned,islandGaps,projections});
console.log(totals, 'Unique mazes:',seen.size);
