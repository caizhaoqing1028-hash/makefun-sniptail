import { box, stitch, print, stamp, line, ink, paper, gold, gradient, poly } from '../art/paint.js';
import { star, glint } from '../art/embroidery.js';
import { control, clock, formatted } from './drawButtons.js';
import { points, medals } from '../run/timedAndCountedRun.js';
import { exploredPercent } from '../map/fillAsYouExplore.js';
import { goalName } from '../depth/starStitch.js';

function toolSummary(run) {
  const leaps = run.tape.filter(row => row[1] >= 8 && row[1] < 12).length;
  const snips = run.cuts - leaps;
  const tags = [];
  if (snips) tags.push(snips + (snips === 1 ? ' snip' : ' snips'));
  if (leaps) tags.push(leaps + (leaps === 1 ? ' leap' : ' leaps'));
  if (run.reels.size) tags.push(run.reels.size + (run.reels.size === 1 ? ' reel' : ' reels'));
  return tags.join(' + ') || 'on foot';
}

function championsRibbon(c, count, t) {
  stamp(c,389,295,1,0,() => {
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
      stamp(c,x,y,1+.035*Math.sin(t*3+n),.19*(n-1),() => {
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

function routeCard(c, r) {
  const { w,h,links,exit } = r.board;
  const dx = 432/w, dy = 179/h;
  const center = i => [665 + dx*(i%w+.5), 286 + dy*(Math.floor(i/w)+.5)];
  box(c,650,273,462,206,14,'#fff2c7',ink,3);
  for (let i=0; i<links.length; i++) {
    const [cx,cy] = center(i);
    if (!r.seen.has(i)) box(c,cx-dx/2,cy-dy/2,dx,dy,0,'#b9d7db');
    if (!(links[i]&1)) line(c,[cx+dx/2,cy-dy/2,cx+dx/2,cy+dy/2],'#347a73',2.8);
    if (!(links[i]&2)) line(c,[cx-dx/2,cy+dy/2,cx+dx/2,cy+dy/2],'#347a73',2.8);
  }
  box(c,665,286,432,179,1,null,'#347a73',3);
  for (let k=0; k<r.steps; k++) {
    const pulled=r.reels.get(k);
    if (pulled) {
      const points=pulled.flatMap(center);
      line(c,points,ink,7);
      line(c,points,'#59e6ff',4);
      continue;
    }
    const tool = r.tape[k][1] >= 4;
    const xy = [...center(r.trail[k]), ...center(r.trail[k+1])];
    line(c,xy,tool ? '#481945':'#fb4d31',tool ? 8:4);
    if (tool) line(c,xy,gold,4.5);
  }
  star(c,...center(exit),12,gold,ink);
}

export function results(c, ui, t) {
  const r = ui.run, win = r.state==='won', last = !r.board.daily && r.board.index===95;
  const title = !win ? 'OUT OF STEPS' : last ? 'CROWN CLAIMED!' : r.board.stitch?'STARS STITCHED!':'MAZE CLEARED!';
  box(c,127,98,1026,502,36,gradient(c,96,510,win?'#71419a':'#922643',ink),ink,5);
  stitch(c,138,109,1004,480,27,'#ffebb98f',2.3);
  print(c,title,640,160,68,win?gold:'#ffb792','center',928,ink,7);
  if (!win) {
    const remaining = r.dist[r.cell];
    print(c,goalName(r)+' was ' + remaining + (remaining === 1 ? ' step away.' : ' walking steps away.'),640,244,32,paper);
    print(c,'Look for fresh cloth. At 6 yarn, snip through a wall.',640,302,23,paper);
    print(c,r.steps+' steps  +  '+r.penalty+' wrong-turn cost  /  '+ r.board.limit +' allowed',640,367,24,gold);
    control(c,ui,'retry',342,450,280,64,gold,'Try again   R',ink,25);
    control(c,ui,'atlas',655,450,280,64,paper,'Quilt atlas   L',ink,25);
    return;
  }
  const msg = ui.replayDone ? 'REPLAY COMPLETE' : ui.result?.pb ? 'NEW PERSONAL BEST' : 'FINISH SCORE';
  const faults = r.errors + (r.errors === 1 ? ' ERROR' : ' ERRORS');
  const area=(r.board.stitch?'STAR STITCH  ·  ':'')+r.board.name.toUpperCase();
  print(c,area+'   /   '+clock(r.elapsed)+'   /   '+r.steps+' STEPS   /   '+faults+'   /   MAP '+exploredPercent(r)+'%',640,218,21,paper,'center',955);
  championsRibbon(c,medals(r),t);
  print(c,msg,390,371,21,'#ffdb78');
  print(c,formatted(points(r)),390,419,57,paper,'center',334,ink,5);
  print(c,r.stars+' / 3 stars   ·   '+ r.thread.length+' yarn kept   ·   '+toolSummary(r),390,464,19,paper,'center',437);
  routeCard(c,r);
  const againstPar = r.board.par-r.steps;
  const margin = againstPar>0 ? againstPar+' UNDER PAR' : againstPar<0 ? -againstPar+' OVER PAR':'ON PAR';
  print(c,'YOUR ROUTE   /   '+r.steps+' STEPS   /   '+margin,878,254,18,'#ffdf81');
  control(c,ui,'retry',177,508,170,54,paper,'Retry   R');
  control(c,ui,'watch',359,508,235,54,'#92e1f4','Input replay   V');
  const seriesEnd = last || r.board.daily;
  control(c,ui,seriesEnd?'guide':'atlas',606,508,193,54,paper,seriesEnd?'Scoring   H':'Atlas   L');
  control(c,ui,'next',812,508,290,54,gold,last||r.board.daily?'Back to atlas':'Next maze   Enter',ink,22);
  if (ui.result && !ui.result.saved) print(c,'Session only · local storage unavailable',643,580,13,paper);
}
