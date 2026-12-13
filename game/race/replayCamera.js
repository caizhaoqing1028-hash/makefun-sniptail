import { box, print, ink, paper, gold, stitch, circle, stamp } from '../art/paint.js';
import { clock, control } from '../hud/drawButtons.js';
import {routes} from '../tools/yarnRoutes.js';
import { position } from '../feel/reelAlongYarn.js';

export function followRunner(c, ui, now, draw) {
  const [x,y] = position(ui,now);
  const shot=ui.frozen && ui.run.reels.get(ui.run.steps-1);
  const z = shot ? 1.75 : 2.08;
  const pts = shot ? shot.map(ui.geo.point) : [[x,y]];
  const mid = axis => (Math.min(...pts.map(v=>v[axis]))+Math.max(...pts.map(v=>v[axis])))*.5;
  const dx = Math.max(1280*(1-z),Math.min(0,(shot ? 493:640)-mid(0)*z));
  const dy = Math.max(602*(1-z),Math.min(96*(1-z),346-mid(1)*z));
  c.save();
  c.translate(dx,dy);
  c.scale(z,z);
  draw(c,ui,now);
  c.restore();
  const event=ui.effects.find(e=>e.kind==='tool'||e.kind==='reel'||e.kind==='leap'||e.kind==='snip');
  if (ui.frozen && event) {
    const reel=event.kind==='reel';
    const locY=y*z+dy;
    const bx=x*z+dx>754 ? 272:1008;
    const by=locY<348 ? 470:220;
    stamp(c,bx,by,1,-.04,()=>{
      box(c,-238,-80,476,160,24,ink,paper,5);
      stitch(c,-229,-70,458,140,17,'#f6de9c',2);
      const action=event.name?.toUpperCase()??(reel?'REEL BACK':event.kind==='snip'?'SEAM OPEN':event.gap?'GAP LEAP':'WALL LEAP');
      print(c,action,0,-34,47,reel?'#67eafe':gold,'center',418);
      const label=reel?event.cost+' TILES IN 1 STEP':event.saved>0?'SAVE '+event.saved+' STEPS':'TAKE A DETOUR';
      print(c,label,0,10,30,paper,'center',414);
      print(c,event.cost+' YARN SPENT   /   '+event.left+' KEPT',0,48,19,gold,'center',422);
    });
  }
}

export function replayDeck(c,ui) {
  const { run, replay, original } = ui;
  const n = run.steps;
  box(c,0,0,1280,101,0,ink);
  box(c,0,600,1280,120,0,ink);
  box(c,3,4,1274,712,20,null,'#68eafd',7);
  stitch(c,13,14,1254,692,14,'#aaeaff',1.4);
  circle(c,54,52,13,'#ff4e54',paper,3);
  print(c,'INPUT REPLAY',83,50,44,'#fffcd1','left',344);
  const label=run.board.stitch?'STAR STITCH ':'MAZE ';
  print(c,label+(run.board.index+1),536,37,17,'#acdbfa','center',184);
  print(c,clock(run.elapsed)+' / '+clock(original.run.elapsed),536,65,19,paper,'center',190);
  control(c,ui,'practice',644,28,189,46,'#baf880','Practice here  B',ink,18);
  control(c,ui,'rate',847,28,99,46,gold,'×'+ui.rate+'  E');
  control(c,ui,'toggle',955,28,142,46,'#94ebfa',ui.frozen?'Play   P':'Pause   P');
  control(c,ui,'stop',1108,28,132,46,paper,'Exit   Esc');
  box(c,33,615,1214,10,5,'#675579');
  box(c,33,615,1214*n/replay.length,10,5,'#7df5f4');
  for (const fault of original.run.faults) {
    const pos=33+1214*fault.move/replay.length;
    circle(c,pos,620,10,'#e6384c',paper,2);
    print(c,'!',pos,621,15,paper);
    ui.buttons.push({key:'seek-'+(fault.move-1),x:pos-8,y:607,w:16,h:26});
  }
  for (const [k,row] of replay.entries()) {
    const pos=33+1214*(k+1)/replay.length;
    if (row[1]>=4 && !original.run.faults.some(f=>f.move===k+1)) {
      circle(c,pos,620,9,row[1]===12?'#67eafe':gold,ink,2);
      ui.buttons.push({key:'seek-'+(k+1),x:pos-9,y:607,w:18,h:25});
    }
  }
  for (let k=0;k<replay.length;k++) {
    const width=1214/replay.length;
    ui.buttons.push({key:'seek-'+(k+1),x:33+width*k,y:609,w:width,h:22});
  }
  print(c,n+' / '+replay.length+' MOVES',42,653,25,paper,'left',234);
  const markers=replay.some(entry=>entry[1]>=4);
  const next=original.run.faults.find(f=>f.move===n+1);
  const tip=next?.kind==='snag'?'SNAG   /   −'+next.steps+' STEP  −'+next.torn+' YARN':next ? 'NEXT   /   −'+next.cost+(next.kind==='dead'?' STEPS':' YARN') :
    markers?'TAB   /   NEXT TOOL':original.result?'VERIFIED FINISH':'RECORDED RUN';
  print(c,tip,42,682,17,next?'#ffb398':'#8ef8cc','left',227);
  if (markers) ui.buttons.push({key:'cycle',x:33,y:670,w:232,h:26});
  control(c,ui,'previous',289,646,85,42,paper,'‹ Step');
  control(c,ui,'forward',386,646,85,42,paper,'Step ›');
  const anchor = Math.min(Math.max(n-5,0),Math.max(0,replay.length-10));
  for (let k=anchor;k<Math.min(anchor+10,replay.length);k++) {
    const action = replay[k][1];
    const x = 493+(k-anchor)*75;
    const fill = k===n-1 ? gold : action===12 ? '#67eafe' : action>=4 ? '#f99968' : k<n ? '#a6e2f2' : '#695781';
    ui.buttons.push({key:'seek-'+(k+1),x,y:642,w:67,h:49});
    box(c,x,642,67,49,10,fill, k===n-1?'white':ink,2.5);
    const text = action>12?routes[action-13][0].toUpperCase():action===12?'REEL':action>=8?'LEAP':action>=4?'SNIP':['→','↓','←','↑'][action];
    print(c,text,x+33,666,action>=4?18:32,k>=n && action<4 ? paper:ink,'center',58);
  }
}
