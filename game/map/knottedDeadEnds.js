import { line, print, circle, ink, box, paper } from '../art/paint.js';
import { blindEnd,mistakeCost } from '../depth/wrongTurnCost.js';
import { exits } from '../maze/walkableRoutes.js';

function cross(c,x,y,s,color) {
  line(c,[x-s,y-s,x+s,y+s],color,3.5);
  line(c,[x-s,y+s,x+s,y-s],color,3.5);
}

function knot(c,x,y,s) {
  c.beginPath();
  for(let n=0;n<=38;n++){
    const angle=n*.36, radius=s*(1-n/42);
    c.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
  }
  c.lineWidth=4;
  c.strokeStyle='#6f6e7b';
  c.stroke();
}

function oldTurn(c,run,g) {
  const at=run.lastMistake;
  if (at==null || at===run.cell || !blindEnd(run,at)) return;
  const {from,cost}=run.mistakes.get(at);
  const [a,b]=g.point(from), [x,y]=g.point(at);
  if (Math.abs(x-a)<=g.dx*1.05 && Math.abs(y-b)<=g.dy*1.05) {
    line(c,[a,b,x,y],'#5b526b',7);
    c.setLineDash([2,5]);
    line(c,[a,b,x,y],'#edddce',3);
    c.setLineDash([]);
  }
  knot(c,x,y,11);
  const [px,py]=g.point(run.cell);
  if (Math.abs(px-x)<136 && Math.abs(py-y)<77) return;
  const side = x<198 ? 1 : x>1070 ? -1 : x>a ? 1:-1;
  const tx=x+side*79;
  if (tx>1080 && y<211) return;
  box(c,tx-59,y-16,118,32,10,'#773044',ink,2);
  print(c,'−'+cost+' STEPS',tx,y,19,paper,'center',104);
}

export function costAndWarning(c,run,g,cut,t) {
  oldTurn(c,run,g);
  const danger=run.trap;
  if (!danger || danger.cell===cut?.target) return;
  const [x,y]=g.point(danger.cell), [px,py]=g.point(run.cell);
  const side = y>207 ? -1:1;
  const avoid=[...run.board.stars,...run.board.spools].map(g.point);
  const [tx,ty]=cut?g.point(cut.target):[-999,-999];
  const align=x<px?-1:1;
  const candidates=[[x,y+side*(g.size*.28+32)],[x+align*102,y],
    [x+align*86,y+side*53],[x,y-side*(g.size*.28+32)],[x-align*102,y]];
  const spot=candidates.find(([a,b])=>a>84 && a<1195 && b>122 && b<571 &&
    !(a>990 && b<205) && !(Math.abs(px-a)<127 && Math.abs(py-b)<89) &&
    !(Math.abs(b-ty)<85 && Math.abs(a-tx)<300) &&
    !avoid.some(([u,v])=>Math.abs(a-u)<90&&Math.abs(b-v)<42));
  if(!spot)return;
  const [ax,ay]=spot;
  line(c,[x,y,ax,ay],'#73223b',3);
  circle(c,x,y,g.size*.2+1.1*Math.sin(t*5),'#c03640',paper,2.3);
  cross(c,x,y,g.size*.08,paper);
  box(c,ax-71,ay-21,142,42,12,'#ab253d',ink,2.3);
  const loss=mistakeCost(run.board,danger.cell);
  print(c,loss===4?'CLIFF END':'DEAD END',ax,ay-8,18,paper);
  const sign = danger.leap ? ['RIGHT','DOWN','LEFT','UP'][danger.d]+' LEAP' : 'AHEAD';
  print(c,sign+'  /  +'+loss+' STEPS',ax,ay+10,13,'#ffdf9a','center',130);
}

export function dangerMarks(c, run, g, t) {
  const nearby = exits(run.board, run.cell);
  for (const cell of run.seen) {
    if (!blindEnd(run,cell) || cell === run.cell) continue;
    const [x,y] = g.point(cell);
    if (nearby.includes(cell)) {
      circle(c,x,y,15 + 1.5*Math.sin(t*6),'#ce273d','#fff7c4',2.5);
      print(c,'−'+mistakeCost(run.board,cell),x,y,16,'white');
    } else {
      cross(c,x,y,g.size*.087,'#c8534c');
    }
  }
}
