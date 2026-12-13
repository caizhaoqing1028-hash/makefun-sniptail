import { box,print,line,poly,stamp,oval,circle,ink,paper,gold } from './paint.js';
import { quote } from '../tools/yarnRoutes.js';
import { hazards } from '../depth/sidePathHazards.js';

const markings=['#9af4cb','#dbff61','#ff87af','#ffdcf8','#ffae3a','#ff7265',
  '#79cbff','#cefdff','#b690ff','#7cffe4','#ff4364','#ffd139'];

export function showHunt(c,ui,t) {
  const {run:r,geo:g}=ui;
  const m=r.moth;
  for(const [cell,index] of r.board.traps) {
    const [x,y]=g.point(cell);
    if(cell===r.cell)continue;
    stamp(c,x,y,Math.min(1,g.size/47),0,()=>{
      poly(c,[0,-12,12,9,-12,9],['#ff954c','#ff5864','#b53584'][index%3],ink,2.5);
      print(c,'!',0,1,15,paper);
    });
  }
  if(!m.cooldown && m.cell!==r.cell) {
    const [x,y]=g.point(m.cell);
    if(ui.screen==='play'){
      const trail=m.next.filter(n=>n!==m.cell);
      if(trail.length) {
        c.setLineDash([3,6]);
        line(c,[x,y,...trail.flatMap(g.point)],'#9e215b',3);
        c.setLineDash([]);
        for(const [i,n] of m.next.entries()){
          if(n===r.cell||n===m.cell)continue;
          const [u,v]=g.point(n);
          const px=u+(m.next[0]===m.next[1]?(i?9:-9):0);
          circle(c,px,v,9,'#912354',paper,2);
          print(c,i+1,px,v,12,paper);
        }
      }
    }
    stamp(c,x,y-7+2*Math.sin(t*4),Math.min(1.05,g.size/49),Math.sin(t*4)*.1,()=>{
      oval(c,0,17,14,4,'#43224832');
      for(const sign of [-1,1]){
        line(c,[sign*2,-6,sign*7,-16,sign*11,-17],ink,2);
        oval(c,sign*10,4,6.5,9,'#b15189',ink,2.2,sign*.75);
        oval(c,sign*11,-5,7+2.5*Math.sin(t*14),14,markings[m.kind],ink,2.7,sign*.89);
        circle(c,sign*13,-6,3.1,'#5a315e',paper,1.3);
      }
      oval(c,0,3,6,10,'#572355',ink,2);
      circle(c,0,-4,8,'#512543',ink,2);
      for(const sign of [-1,1])oval(c,sign*3,-5,1.9,2.7,gold);
    });
  }
  if(ui.screen!=='play')return;
  if(ui.toolHover?.startsWith('yarn')){
    const move=quote(r,Number(ui.toolHover.slice(4)));
    if(move.target!=null){
      const a=g.point(r.cell),b=g.point(move.target);
      c.setLineDash([4,7]);
      line(c,[...a,...b],ink,6);
      line(c,[...a,...b],gold,3.5);
      c.setLineDash([]);
      circle(c,...b,g.size*.31,null,move.ready?'#007462':'#ac334b',4);
    }
  }else if(ui.pointer) {
    const i=g.hit(ui.pointer.x,ui.pointer.y);
    if(!r.board.traps.has(i))return;
    const [x,y]=g.point(i),tx=Math.max(119,Math.min(1161,x));
    const ty=y<244?y+48:y-48;
    box(c,tx-106,ty-16,212,32,8,ink,paper,2);
    print(c,hazards[r.board.traps.get(i)][0].toUpperCase()+'   /   PATCH  3',tx,ty,16,paper,'center',196);
  }
}
