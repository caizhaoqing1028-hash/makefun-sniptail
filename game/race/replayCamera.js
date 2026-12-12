import { box, line, print, ink, paper, gold, stitch, circle } from '../art/paint.js';
import { clock, control } from '../hud/drawButtons.js';

export function followRunner(c, ui, now, draw) {
  const { geo:g, run:r } = ui;
  const [x,y] = g.point(r.cell);
  const [u,v] = ui.origin || [x,y];
  const f = 1 - Math.pow(1-Math.min(1,Math.max(0,(now-ui.moved)/130)),3);
  const z = 2.08;
  const dx = Math.max(1280*(1-z),Math.min(0,640-(u+(x-u)*f)*z));
  const dy = Math.max(602*(1-z),Math.min(96*(1-z),346-(v+(y-v)*f)*z));
  c.save();
  c.translate(dx,dy);
  c.scale(z,z);
  draw(c,ui,now);
  c.restore();
}

export function replayDeck(c,ui) {
  const { run, replay, original } = ui;
  const n = run.steps;
  box(c,0,0,1280,101,0,ink);
  box(c,0,600,1280,120,0,ink);
  box(c,3,4,1274,712,20,null,'#68eafd',7);
  stitch(c,13,14,1254,692,14,'#aaeaff',1.4);
  circle(c,54,52,13,'#ff4e54',paper,3);
  print(c,'INPUT REPLAY',83,50,44,'#fffcd1','left',362);
  print(c,run.board.name.toUpperCase()+'    /    MAZE '+(run.board.index+1),632,37,18,'#acdbfa','center',345);
  print(c,clock(run.elapsed)+'   /   '+clock(original.run.elapsed),632,65,25,paper);
  control(c,ui,'rate',847,28,99,46,gold,'×'+ui.rate+'  E');
  control(c,ui,'toggle',955,28,142,46,'#94ebfa',ui.frozen?'Play   P':'Pause   P');
  control(c,ui,'stop',1108,28,132,46,paper,'Exit   Esc');
  box(c,33,615,1214,10,5,'#675579');
  box(c,33,615,1214*n/replay.length,10,5,'#7df5f4');
  for (const [k,row] of replay.entries()) {
    if (row[1]>=4) circle(c,33+1214*(k+1)/replay.length,620,8,gold,ink,2);
  }
  print(c,n+' / '+replay.length+' MOVES',42,653,25,paper,'left',234);
  print(c,original.result?'VERIFIED FINISH':'RECORDED RUN',42,682,17,'#8ef8cc','left',227);
  control(c,ui,'previous',289,646,85,42,paper,'‹ Step');
  control(c,ui,'forward',386,646,85,42,paper,'Step ›');
  const anchor = Math.min(Math.max(n-5,0),Math.max(0,replay.length-10));
  for (let k=anchor;k<Math.min(anchor+10,replay.length);k++) {
    const action = replay[k][1];
    const x = 493+(k-anchor)*75;
    const fill = k===n-1 ? gold : action>=4 ? '#f99968' : k<n ? '#a6e2f2' : '#695781';
    box(c,x,642,67,49,10,fill, k===n-1?'white':ink,2.5);
    const text = action>=8?'LEAP':action>=4?'SNIP':['→','↓','←','↑'][action];
    print(c,text,x+33,666,action>=4?18:32,k>=n && action<4 ? paper:ink,'center',58);
  }
}
