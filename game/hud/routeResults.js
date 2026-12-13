import { box, stitch, print, stamp, circle, ink, paper, gold, gradient, poly } from '../art/paint.js';
import { star, glint } from '../art/embroidery.js';
import { hare } from '../art/pipTheHare.js';
import { finishMap } from './finishMap.js';
import { control, clock, formatted } from './drawButtons.js';
import { points, medals } from '../run/timedAndCountedRun.js';
import { exploredPercent } from '../map/fillAsYouExplore.js';
import { goalName } from '../depth/starStitch.js';

function toolSummary(run) {
  const leaps = run.tape.filter(row => row[1] >= 8 && row[1] < 12).length;
  const snips = run.cuts - leaps;
  const tags = [];
  const other=run.tape.filter(row=>row[1]>12).length;
  if(other)tags.push(other+' thread moves');
  if (snips) tags.push(snips + (snips === 1 ? ' snip' : ' snips'));
  if (leaps) tags.push(leaps + (leaps === 1 ? ' leap' : ' leaps'));
  if (run.reels.size) tags.push(run.reels.size + (run.reels.size === 1 ? ' reel' : ' reels'));
  return tags.join(' + ') || 'on foot';
}

function championsRibbon(c, count, t, age) {
  stamp(c,344,295,.96,0,() => {
    const rays = c.createRadialGradient(0,0,25,0,0,142);
    rays.addColorStop(0,'#ffa42577');
    rays.addColorStop(1,'#ffffab00');
    for (let k=0;k<24;k++) {
      const a = k*Math.PI/12 + t*.23;
      poly(c,[0,0,143*Math.sin(a),80*Math.cos(a),143*Math.sin(a+.14),80*Math.cos(a+.14)],rays);
    }
    for(const flip of [-1,1]) {
      c.scale(flip,1);
      poly(c,[108,-8,193,-30,173,5,193,33,105,28], '#e84942',ink,3);
      poly(c,[100,12,143,30,137,5], '#96284c',ink,3);
      c.scale(flip,1);
    }
    box(c,-143,-9,286,42,8,'#ed4945',ink,4);
    stitch(c,-137,-3,274,29,5,'#ffb96e',2);
    for (let n=0; n<3; n++) {
      const x=(n-1)*94, y=(n===1?-7:9);
      const beat=Math.min(1,Math.max(0,(age-n*.105)*3.4));
      const pop=n<count ? .68+.32*beat+.34*Math.sin(beat*Math.PI) : 1;
      stamp(c,x,y,pop+.035*Math.sin(t*3+n),.19*(n-1),() => {
        const r=n===1?54:43;
        star(c,0,4,r,n<count?'#e68127':'#664e6b',ink);
        star(c,0,-2,r-6,n<count?gold:'#82618c',n<count?'#fff497':'#a2819f');
        if (n<count) glint(c,-10,-10,14,paper);
      });
    }
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4-.2;
      glint(c,188*Math.cos(a),52*Math.sin(a),5+3*Math.sin(3*t+i),gold);
    }
  });
}

function victory(c,t,last) {
  const hop=.5+.5*Math.sin(t*4);
  hare(c,210,173,1.38,t,0,hop*.52);
  if (last) stamp(c,214,142-hop*8,1,-.1,()=>{
    poly(c,[-20,5,-25,-16,-12,-6,0,-25,12,-6,25,-16,20,5],gold,ink,3.6);
    box(c,-20,1,40,7,3,'#e67c24',ink,2.6);
    for (const x of [-24,0,24]) circle(c,x,x===0?-24:-16,4,gold,ink,1.7);
    circle(c,0,-6,4,'#fe5b52',ink,1.5);
    glint(c,24,-17,8+hop*4,paper);
  });
  for (const sign of [-1,1]) for(let k=0;k<7;k++) {
    const phase=(t*.24+k*.382)%1;
    const x=640+sign*(522+56*Math.sin(k*4+phase*6));
    const y=115+482*phase;
    stamp(c,x,y,.85*Math.sin(phase*Math.PI),k*2+t*3,()=>{
      if (k%2) glint(c,0,0,13,gold);
      else box(c,-5,-9,10,18,3,k%3?'#63edcd':'#ff8671',ink,1.6);
    });
  }
}

export function results(c, ui, t) {
  const r = ui.run, win = r.state==='won', last = !r.board.daily && r.board.index===179;
  const title = !win ? 'OUT OF STEPS' : last ? 'OUT THROUGH THE GATE!' : r.board.stitch?'STARS STITCHED!':'MAZE CLEARED!';
  box(c,127,98,1026,502,36,gradient(c,96,510,win?'#71419a':'#922643',ink),ink,5);
  stitch(c,138,109,1004,480,27,'#ffebb98f',2.3);
  if (win) victory(c,t,last);
  if (win) print(c,title,640,164,70,'#ae4d33','center',726,ink,9);
  print(c,title,640,158,70,win?gold:'#ffb792','center',726,ink,6);
  if (!win) {
    const remaining = r.dist[r.cell];
    print(c,goalName(r)+' was ' + remaining + (remaining === 1 ? ' step away.' : ' walking steps away.'),640,244,32,paper);
    const fault=r.faults.at(-1);
    const tip=fault ? 'Move '+fault.move+(fault.kind==='dead'?' hit a dead end.':fault.kind==='snag'?' hit a snag.':' hit thorns.')+' Review it, then press B to practice.' :
      'Press V to review. Press B in the replay to try a different route.';
    print(c,tip,640,302,23,paper,'center',919);
    print(c,r.steps+' steps  +  '+r.penalty+' wrong-turn cost  /  '+ r.board.limit +' allowed',640,367,24,gold);
    if (ui.practice) print(c,'PRACTICE   /   NO RECORDS',640,409,18,paper);
    control(c,ui,'retry',219,450,260,64,gold,'Try again   R',ink,24);
    control(c,ui,'watch',493,450,294,64,'#92e1f4','Review run   V',ink,24);
    control(c,ui,'atlas',801,450,260,64,paper,'Sky atlas   L',ink,24);
    return;
  }
  const msg = ui.practice ? 'PRACTICE  ·  NOT SAVED' : ui.replayDone ? 'REPLAY COMPLETE' : ui.result?.pb ? 'NEW PERSONAL BEST' : 'FINISH SCORE';
  const faults = r.errors + (r.errors === 1 ? ' ERROR' : ' ERRORS');
  const mode=r.board.daily?'DAILY':(r.board.stitch?'STAR STITCH ':'MAZE ')+(r.board.index+1);
  const area=mode+'  ·  '+r.board.name.toUpperCase();
  print(c,area+'   /   '+clock(r.elapsed)+'   /   '+faults+'   /   MAP '+exploredPercent(r)+'%',640,214,21,paper,'center',867);
  championsRibbon(c,medals(r),t,t-ui.until/1000);
  print(c,msg,344,369,21,'#ffdb78');
  print(c,formatted(points(r)),344,419,58,paper,'center',334,ink,5);
  print(c,r.stars+' / 3 stars   ·   '+ r.thread.length+' yarn kept   ·   '+toolSummary(r),344,464,19,paper,'center',385);
  finishMap(c,ui,t);
  control(c,ui,'retry',177,508,170,54,paper,'Retry   R');
  control(c,ui,'watch',359,508,235,54,'#92e1f4','Input replay   V');
  const seriesEnd = last || r.board.daily;
  control(c,ui,seriesEnd?'guide':'atlas',606,508,193,54,paper,seriesEnd?'Scoring   H':'Atlas   L');
  control(c,ui,'next',812,508,290,54,gold,last||r.board.daily?'Back to atlas':'Next maze   Enter',ink,22);
  if (ui.result && !ui.result.saved) print(c,'Session only · local storage unavailable',643,580,13,paper);
}
