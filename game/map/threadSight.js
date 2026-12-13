import { ink, line, circle, print, stamp, poly, box, paper } from '../art/paint.js';

const purple='#52369d', blue='#56ecf4';

function trace(c,g,cells,color,tint,t) {
  if(cells.length<2) return;
  const pts=cells.flatMap(g.point);
  const w=Math.max(4.5,g.size*.118);
  c.save();
  line(c,pts,color,w);
  c.setLineDash([w*.3,w*1.35]);
  c.lineDashOffset=-t*14;
  line(c,pts,tint,w*.58);
  c.restore();
  const stride=cells.length>22 ? 4:2;
  for(let k=0;k<cells.length-1;k+=stride) {
    const [x,y]=g.point(cells[k]),[u,v]=g.point(cells[k+1]);
    const f=.55+.07*Math.sin(t*5);
    stamp(c,x+(u-x)*f,y+(v-y)*f,w/7,Math.atan2(v-y,u-x),()=>{
      poly(c,[-5,-7,6,0,-5,7],tint,color,2);
    });
  }
}

export function showBypass(c,ui,t) {
  const {paths,geo:g,run:r}=ui;
  if(!paths) return;
  const {walk,take,join,walkTotal}=paths;
  trace(c,g,walk,purple,'#fff5ff',t);
  trace(c,g,take.slice(1),'#005754',blue,t);
  const [jx,jy]=g.point(join);
  circle(c,jx,jy,7,blue,ink,2);
  const [px,py]=g.point(r.cell);
  const [tx,ty]=g.point(take[1]);
  const avoid=[...r.board.stars,...r.board.spools,...r.board.thorns].map(g.point);
  if(r.trap)avoid.push(g.point(r.trap.cell));
  if(r.lastMistake!=null)avoid.push(g.point(r.lastMistake));
  // The whole label needs space, including its ribbon ends.
  let best=null;
  for (const cell of walk.slice(1,-1)) {
    const [x,y]=g.point(cell);
    for (const sign of [-1,1]) {
      const u=x+sign*85;
      if (u<115 || u>1160 || (u>1030 && y<231)) continue;
      if (Math.abs(u-tx)<324 && Math.abs(y-ty)<85) continue;
      if (Math.abs(u-px)<130 && Math.abs(y-py)<96) continue;
      const tile=g.hit(u,y);
      if(avoid.some(([a,b])=>Math.abs(u-a)<91&&Math.abs(y-b)<41))continue;
      const score=(walk.includes(tile)?-400:0)+(r.cord.includes(tile)?-250:0)+Math.abs(px-u)*.48-Math.abs(py-y)*.5;
      if(!best || best.score<score) best={x,y,u,score};
    }
  }
  if (!best) return;
  const {x,y,u}=best;
  line(c,[x,y,u,y],purple,4);
  circle(c,x,y,6,paper,purple,3);
  box(c,u-68,y-17,136,34,11,purple,paper,2.5);
  print(c,'WALK  '+walkTotal,u,y,21,paper,'center',123);
}
