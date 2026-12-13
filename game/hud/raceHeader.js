import { ink, gold, paper, box, line, print, stamp, gradient, poly } from '../art/paint.js';
import { control, clock } from './drawButtons.js';
import { exploredPercent } from '../map/fillAsYouExplore.js';
import { left } from '../run/timedAndCountedRun.js';
import { star } from '../art/embroidery.js';
import { goalName } from '../depth/starStitch.js';

export function logo(c, x, y, scale = 1) {
  stamp(c,x,y,scale,-.046,() => {
    c.transform(1,0,-.12,1,0,0);
    for (const [word,dx,tint,w] of [['SNIP',-51,'#ff573c',106],['TAIL',50,'#ffbd1e',98]]) {
      print(c,word,dx,4,46,ink,'center',w,ink,9);
      print(c,word,dx,0,46,tint,'center',w,ink,8);
      print(c,word,dx,0,46,tint,'center',w,paper,2.4);
    }
  });
}

import { split } from '../race/personalGhost.js';
import { quote } from '../tools/yarnRoutes.js';
import { chosen } from './cutOrKeep.js';
import { reelOffer } from '../tools/reelBackToFork.js';

export function stitchMap(c,r,x,y,w,h,large) {
  const b=r.board,m=r.moth;
  const px=w/b.w,py=h/b.h;
  const dot=(i,color,scale)=>{
    const [u,v]=point(i);
    box(c,u-px*scale/2,v-py*scale/2,px*scale,py*scale,1,color);
  };
  const point=i=>[x+(i%b.w+.5)*px,y+(Math.floor(i/b.w)+.5)*py];
  box(c,x-5,y-4,w+10,h+8,8,'#2b2043');
  for(let i=0;i<b.mask.length;i++) if(b.mask[i])dot(i,'#574971',1.01);
  for(const i of r.seen){
    const color=r.visited.has(i)?paper:'#72e7c8';
    dot(i,color,.62);
    for(const [bit,n] of [[1,i+1],[2,i+b.w]])if(b.links[i]&bit&&r.seen.has(n)){
      line(c,[...point(i),...point(n)],color,Math.min(px,py)*.54);
    }
  }
  if(large){
    for(let i=1;i<r.trail.length;i++){
      const prev=r.trail[i-1],next=r.trail[i];
      const leg=r.reels.get(i-1)??[prev,next];
      line(c,leg.flatMap(point),r.tape[i-1][1]>=4?'#f8a029':'#fa4e33',5);
    }
    for(const i of b.stars)if(!r.collected.has(i))star(c,...point(i),12,gold,ink);
    for(const i of r.mistakes.keys())dot(i,'#fb7974',.55);
  }
  dot(b.exit,gold,.94);
  if(r.goal!==b.exit)dot(r.goal,gold,.83);
  if(!m.cooldown){
    dot(m.cell,'#ff529b',.94);
    for(const [k,i] of m.next.entries()){
      const [u,v]=point(i);
      const off=m.next[0]===m.next[1]?(k?1:-1)*(large?11:5):0;
      const z=large?22:10;
      box(c,u+off-z/2,v-z/2,z,z,4,'#9a184c',paper,1);
      print(c,k+1,u+off,v,large?17:9,paper);
    }
  }
  dot(r.cell,'#ff4931',large?.44:.76);
}

function plan(ui) {
  const r=ui.run,b=r.board;
  if(ui.practice)return 'PRACTICE  /  NO RECORDS  /  R FOR A SCORED RUN';
  if(r.state!=='playing')return r.state==='won'?'GATE REACHED   /   '+r.steps+' MOVES   /   '+r.stars+' STARS':'OUT OF STEPS   /   V TO REVIEW';
  if(ui.toolHover?.startsWith('yarn')){
    const move=quote(r,Number(ui.toolHover.slice(4)));
    return move.name.toUpperCase()+'  /  '+move.help+'  /  '+(move.target==null?'No target':move.cost+' yarn');
  }
  if(ui.toolHover==='reel') {
    const offer=reelOffer(r);
    return offer?'REEL  '+offer.cost+' TILES TO THE FORK   /   COST  '+offer.cost+' YARN':'Pass a fork, then walk at least two tiles';
  }
  if(!r.steps)return b.stitch?'TAKE STARS 1, 2 AND 3 IN ORDER TO OPEN THE EXIT':b.hint;
  const move=chosen(ui,ui.toolHover);
  const gap=split(r,ui.ghost);
  const record=gap==null?'': '   /   GHOST '+(Math.abs(gap)/1000).toFixed(1)+'s '+(gap<0?'BEHIND':gap>0?'AHEAD':'EVEN');
  if(move?.ready && move.saved>0 && !move.warning){
    return 'PLAN   '+move.type.toUpperCase()+' FOR '+move.cost+' YARN   /   SAVE '+move.saved+(move.saved===1?' STEP':' STEPS')+record;
  }
  return 'REACH '+goalName(r)+'   /   '+Math.max(0,left(r))+' STEPS LEFT   /   '+r.moth.name.toUpperCase()+' MOTH  −'+r.moth.bite+' YARN'+record;
}

export function header(c,ui) {
  const r=ui.run,b=r.board;
  box(c,-4,-15,1288,116,17,gradient(c,0,102,'#fffde8','#fff0ca'),ink,4);
  logo(c,113,30,.94);
  const yy=control(c,ui,'atlas',12,57,209,33,'#ffe087','',ink,14,9);
  print(c,b.daily?'DAILY  '+b.id:(b.stitch?'STITCH ':'')+(b.index+1)+' / 180   '+b.name+' ▾',117,yy+17,16,ink,'center',196);
  print(c,'SPEND YOUR TAIL TO CUT THROUGH WALLS',556,23,30,'#542635','center',632);
  box(c,234,42,641,25,8,'#006654');
  print(c,plan(ui),554,55,17,paper,'center',625);
  const turns=r.errors+' WRONG TURN'+(r.errors===1?'':'S')+'  −'+r.penalty+' STEPS';
  print(c,'TIME  '+clock(r.elapsed),311,84,20,ink,'center',148);
  print(c,'STEPS  '+r.steps+' / '+b.limit,480,84,20,ink,'center',168);
  print(c,turns,721,84,18,'#a32538','center',284);
  box(c,887,4,231,92,12,'#2b2043',ink,2);
  stitchMap(c,r,903,11,199,57,false);
  print(c,'MAP  '+exploredPercent(r)+'% STITCHED',1003,84,17,'#f9ea92','center',218);
  ui.buttons.push({key:'map',x:887,y:4,w:231,h:92});
  control(c,ui,'pause',1128,9,66,35,'#ffb475','Ⅱ  P',ink,16,9);
  control(c,ui,'sound',1201,9,67,35,'#b5e6bb',ui.mute?'Muted':'Sound',ink,15,9);
  control(c,ui,'kit',1128,53,66,35,'#9be7f4','Tools',ink,15,9);
  control(c,ui,'guide',1201,53,67,35,paper,'?  H',ink,16,9);
}
