import { box, circle, line, oval, stamp, poly, print, ink, paper, gold, puff } from '../art/paint.js';
import { scissors, wings } from '../art/sewingKit.js';

function trace(c, path, color, width, offset) {
  c.save();
  c.translate(0, offset);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke(path);
  c.restore();
}

function threadPath(cells, g, end, jumps) {
  const cord = new Path2D();
  let last;
  for (const [index,i] of cells.entries()) {
    const [x,y] = g.point(i);
    if (jumps?.has(index-1) || (last && (Math.abs(x-last[0]) > g.dx*1.1 || Math.abs(y-last[1]) > g.dy*1.1))) {
      cord.moveTo(x,y);
    } else cord.lineTo(x,y);
    last = [x,y];
  }
  if (end) cord.lineTo(...end);
  return cord;
}

export function drawTrail(c, run, g, actor, t, price) {
  const w = g.size * .19;
  const end = run.tape.at(-1)?.[1] >= 8 ? null : actor;
  const old = threadPath(run.trail.slice(0,-1), g, end,run.reels);
  trace(c, old, '#ac674771', w*.58, 1);
  c.setLineDash([3, 7]);
  trace(c, old, '#fffbd4', w*.3, 0);
  c.setLineDash([]);
  if (!run.thread.length) return;
  const count = Math.min(run.thread.length, run.cord.length-1);
  const active = run.cord.slice(-count-1, -1);
  const tail = threadPath(end ? active : active.concat(run.cell), g, end);
  trace(c, tail, '#822e5261', w*1.45, 3);
  trace(c, tail, '#99253c', w*1.23, .5);
  trace(c, tail, '#ff5337', w, 0);
  c.setLineDash([w*.19, w*.52]);
  c.lineDashOffset = -t*3;
  trace(c, tail, '#ffb366', w*.36, -w*.14);
  c.setLineDash([]);
  c.lineDashOffset = 0;
  if (price && active.length >= price) {
    const tips = active.slice(0,price);
    const cut = threadPath(tips.concat(active[price] ?? run.cell),g);
    trace(c,cut,'#e95e16',w,0);
    trace(c,cut,'#ffbd22',w*.77,0);
    c.setLineDash([3,6]);
    trace(c,cut,'#fffed2',w*.35,-1);
    c.setLineDash([]);
  }
  for (const i of new Set(active)) {
    const [x,y] = g.point(i);
    const cost = price && active.indexOf(i)<price;
    circle(c,x,y,w*.64,cost?gold:'#ff5533',cost?'#dc641c':'#ae2737',1.4);
    oval(c,x-w*.14,y-w*.23,w*.33,w*.17,cost?paper:'#ffa36e');
  }
}

export function cutHint(c, run, g, cut, t, routes) {
  const [x,y] = g.point(run.cell);
  const [u,v] = g.point(cut.target);
  const color = cut.ready ? '#00795c' : '#893260';
  const glow = cut.ready ? '#baff52' : '#ffb9dd';
  const r = g.size * .31 + Math.sin(t * 6) * 1.7;
  circle(c,u,v,r+3,'#fff9c6aa', '#fffce1', 4);
  circle(c,u,v,r,glow, color, 3);
  c.setLineDash([5,6]);
  line(c, [x,y,u,v], color, 6);
  c.setLineDash([]);
  stamp(c,u,v,.88,cut.d*Math.PI/2, () => {
    poly(c,[-8,-10,8,0,-8,10,-4,0], color);
  });
  if (cut.type === 'snip') scissors(c,(x+u)/2,(y+v)/2,g.size/56,-.7);
  else wings(c,(x+u)/2,(y+v)/2,g.size/51);
  const number = cut.saved;
  const unit = Math.abs(number)===1 ? ' STEP':' STEPS';
  const msg = number > 0 ? 'SAVE ' + number + unit : number < 0 ? '+' + -number + unit : 'EVEN ROUTE';
  const avoidExit = u > 955 && v < 245;
  const side = u < 282 || (u < 994 && cut.d!==2);
  const horizontal = cut.d%2 || (cut.d===0 && u<980) || (cut.d===2 && u>290);
  const dir = v < 221 ? 1 : -1;
  let tx = horizontal ? u+(side?1:-1)*(r+116) : Math.max(124,Math.min(1145,u));
  const ty = horizontal ? Math.min(548,Math.max(avoidExit?212:151,v)) : v + dir*(r+51);
  let startX = u;
  if (routes && horizontal) {
    const [jx,jy]=g.point(routes.join);
    const sign=side?1:-1;
    const extend=jx+sign*129;
    if (Math.abs(jy-v)<1 && sign*(jx-u)>0 && Math.abs(jx-u)<g.dx*1.1
        && extend>124 && extend<1156) {
      tx=extend;
      startX=jx+sign*7;
    }
  }
  line(c,[startX,v,tx,ty],color,9);
  line(c,[startX,v,tx,ty],glow,4);
  puff(c,tx-101,ty-31,202,60,15,color,ink,'#162e36');
  box(c,tx-98,ty-28,196,54,12,null,paper,1.8);
  const cost = (cut.warning || cut.type.toUpperCase())+(routes?'  '+routes.toolTotal+'   ·   ':'  ')+'−'+cut.cost+' YARN';
  print(c,cut.ready?cost:'NEED '+(cut.cost-run.thread.length)+' YARN',tx,ty-14,16,paper,'center',183);
  print(c,msg,tx,ty+8,23,cut.ready?'#e1ff72':paper,'center',184);
  circle(c,u,v,r*.83,glow);
  stamp(c,u,v,.86,cut.d*Math.PI/2, () => {
    poly(c,[-8,-10,8,0,-8,10,-4,0], color);
  });
}
