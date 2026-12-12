import { box, line, print, circle, ink, paper, stamp, poly } from '../art/paint.js';
import { reelOffer } from '../tools/reelBackToFork.js';

export function position(ui, now) {
  const {run,geo:g} = ui;
  const delta=Math.min(1,Math.max(0,(now-ui.moved)/ui.duration));
  const pull=run.reels.get(run.steps-1);
  if (pull && delta<1) {
    const step=(pull.length-1)*(.5-.5*Math.cos(delta*Math.PI));
    const i=Math.min(pull.length-2,Math.floor(step));
    const a=g.point(pull[i]), b=g.point(pull[i+1]);
    return a.map((v,k)=>v+(b[k]-v)*(step-i));
  }
  const end=g.point(run.cell);
  if (!ui.origin) return end;
  return end.map((v,k)=>v+(ui.origin[k]-v)*(1-delta)**3);
}

function thread(c, cells, g, t) {
  const path=cells.flatMap(g.point);
  line(c,path,'#1c4169',9);
  line(c,path,'#48edfa',6);
  c.setLineDash([3,8]);
  c.lineDashOffset=-t*25;
  line(c,path,'#fff9bd',3.5);
  c.setLineDash([]);
  c.lineDashOffset=0;
}

export function anchor(c,ui,t) {
  const {run,geo:g}=ui, offer=reelOffer(run);
  if (!offer?.ready) return;
  const show=ui.toolHover==='reel';
  if (show) thread(c,run.branch.slice().reverse(),g,t);
  const [x,y]=g.point(offer.target);
  stamp(c,x,y,Math.min(1,g.size/62),0,()=>{
    circle(c,0,2,11,'#21698b',ink,2);
    circle(c,0,-1,10,'#5af6fc',ink,2);
    circle(c,0,-1,4,'#386995');
    if (show) {
      const y1=y<196?36:-36;
      box(c,-53,y1-15,106,30,8,ink,paper,2);
      print(c,'FORK',0,y1,17,paper);
    }
  });
}

export function reeling(c,ui,now) {
  const move=ui.run.reels.get(ui.run.steps-1);
  if (!move) return;
  const delta=Math.max(0,(now-ui.moved)/ui.duration);
  if (delta>1.65) return;
  c.save();
  c.globalAlpha=Math.min(1,(1.65-delta)*2);
  thread(c,move,ui.geo,now/1000);
  for (let n=1;n<move.length;n++) {
    const a=ui.geo.point(move[n-1]), b=ui.geo.point(move[n]);
    stamp(c,(a[0]+b[0])/2,(a[1]+b[1])/2,.73,Math.atan2(b[1]-a[1],b[0]-a[0]),()=>{
      poly(c,[-6,-7,6,0,-6,7],paper,ink,2.5);
    });
  }
  c.restore();
}
