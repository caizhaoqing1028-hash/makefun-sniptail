import { ink, paper, gold, box, line, print, circle, poly } from '../art/paint.js';
import { star } from '../art/embroidery.js';
import { racePosition } from '../race/raceTheWalk.js';
import { over } from './drawButtons.js';

const violet='#603da5', coral='#cc3529';

function route(c,r,walk,point,dx,dy) {
  const { original,exit,w,start }=r.board;
  box(c,575,280,530,171,2,'#608cc3');
  for (let i=0; i<original.length; i++) {
    if(!r.board.mask[i])continue;
    const [x,y]=point(i);
    box(c,x-dx/2,y-dy/2,dx+.45,dy+.45,0,r.seen.has(i)?'#fff4cc':'#c5e3de');
  }
  for (let i=0; i<original.length; i++) {
    if(!r.board.mask[i])continue;
    const [x,y]=point(i);
    const u=x+dx/2, v=y+dy/2;
    if(!r.board.mask[i-w]) line(c,[u-dx,v-dy,u,v-dy],'#528a82',2.2);
    if(!(i%w)||!r.board.mask[i-1]) line(c,[u-dx,v-dy,u-dx,v],'#528a82',2.2);
    if (!(original[i]&1)) line(c,[u,v-dy,u,v],'#528a82',2.2);
    if (!(original[i]&2)) line(c,[u-dx,v,u,v],'#528a82',2.2);
  }
  box(c,575,280,w*dx,original.length/w*dy,2,null,'#347a73',3);
  const par=walk.flatMap(point);
  line(c,par,paper,9);
  line(c,par,violet,7.5);
  c.setLineDash([2,6]);
  line(c,par,paper,3);
  c.setLineDash([]);
  const tools=[];
  for (let k=0; k<r.steps; k++) {
    const leg=r.reels.get(k) ?? [r.trail[k],r.trail[k+1]];
    const pts=leg.flatMap(point);
    line(c,pts,coral,4.2);
    if (r.tape[k][1]>=4) tools.push([pts,leg.length>2]);
  }
  for (const [pts,reel] of tools) {
    line(c,pts,ink,8);
    line(c,pts,reel?'#25e0eb':gold,4);
  }
  circle(c,...point(start),6,coral,paper,2);
  star(c,...point(exit),12,gold,ink);
}

function runner(c,pt,color,offset) {
  const [x,y]=pt;
  circle(c,x,y,10,paper,ink,2);
  circle(c,x,y,7,color);
  poly(c,[x-4,y-1,x+4,y-1,x,y+4],paper);
  circle(c,x,y+offset,3.5,color,paper,1.5);
}

export function finishMap(c,ui,t) {
  const {run:r,race}=ui;
  const dx=530/r.board.w,dy=171/r.board.h;
  const point=i=>[575+dx*(i%r.board.w+.5),280+dy*(Math.floor(i/r.board.w)+.5)];
  const area=[560,235,560,256];
  ui.buttons.push({key:'compare',x:560,y:235,w:560,h:256});
  const elapsed=ui.raceAt==null ? null : t*1000-ui.raceAt;
  const move=elapsed==null ? race.moves : Math.max(0,elapsed-260)/Math.max(48,Math.min(145,6100/race.moves));
  if (move>=race.moves) ui.raceAt=null;
  const active=ui.raceAt!=null;
  box(c,...area,17,'#fff1c6',over(ui,...area)?gold:ink,4);
  for (const [x,label,color,n] of [[572,'WALK',violet,race.walk.length-1],[781,'YOU',coral,r.steps]]) {
    box(c,x,241,196,32,10,color);
    const count=active?Math.min(n,Math.floor(move))+' / '+n:n;
    print(c,label+'  '+count,x+98,258,23,paper,'center',181);
  }
  print(c,'STEPS',1046,258,22,ink);
  route(c,r,race.walk,point,dx,dy);
  if (active) {
    runner(c,racePosition(race.walk,null,move,point),violet,-13);
    runner(c,racePosition(race.player,race.reels,move,point),coral,13);
  }
  const gap=race.margin;
  const margin=gap>0?gap+' UNDER PAR':gap<0?-gap+' OVER PAR':'ON PAR';
  print(c,margin,716,471,24,gap>=0?'#00664e':'#a22636','center',266);
  print(c,active?'■  Stop race   C':'▶  Race both   C',980,471,20,ink,'center',239);
}
