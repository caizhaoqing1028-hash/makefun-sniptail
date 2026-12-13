import { drawWalls } from '../maze/stitchedWalls.js';
import { floatingIsland } from './floatingIsland.js';
import { showHunt } from './mothFlight.js';
import { sky, cascade } from './cloudSea.js';
import { drawCloth } from '../map/surveyedCloth.js';
import { palette } from './dyedWool.js';
import { dangerMarks, costAndWarning } from '../map/knottedDeadEnds.js';
import { drawTrail, cutHint } from '../tail/drawUnspoolingTrail.js';
import { spool, burr } from './sewingKit.js';
import { sunGate } from './sunGate.js';
import { hare, playerMarker } from './pipTheHare.js';
import { line, box, stamp, print, circle, oval, paper } from './paint.js';
import { ghostFrame } from '../race/personalGhost.js';
import { chosen } from '../hud/cutOrKeep.js';
import { bursts } from '../feel/threadBurst.js';
import { floatingStars,dusk } from './lanternStars.js';
import { anchor, position, reeling } from '../feel/reelAlongYarn.js';
import { showBypass } from '../map/threadSight.js';

function sheet(canvas, scale) {
  if (canvas.width!==1280*scale) {
    canvas.width = 1280*scale;
    canvas.height = 720*scale;
  }
  const c = canvas.getContext('2d');
  c.setTransform(scale,0,0,scale,0,0);
  c.lineCap = c.lineJoin = 'round';
  return c;
}

function base(ui) {
  const { run, geo } = ui;
  if (ui.baseStep === run.steps && ui.layer) return ui.layer;
  const canvas = ui.layer ??= document.createElement('canvas');
  const scale = ui.screen === 'replay' ? 2 : 1;
  const c = sheet(canvas,scale);
  const p = palette(run.board.world);
  if (ui.stageBoard!==run.board || ui.stageScale!==scale || ui.view!==geo) {
    const stage=ui.land ??= document.createElement('canvas');
    const lc=sheet(stage,scale);
    lc.clearRect(0,0,1280,720);
    ui.water=floatingIsland(lc,run.board,geo);
    ui.stageBoard=run.board;
    ui.stageScale=scale;
  }
  if (ui.wallBoard!==run.board || ui.wallCount!==run.doors.length || ui.wallScale!==scale || ui.view!==geo) {
    const layer=ui.walls ??= document.createElement('canvas');
    const wc=sheet(layer,scale);
    wc.clearRect(0,0,1280,720);
    drawWalls(wc,run.board,geo,p);
    ui.wallBoard=run.board;
    ui.wallCount=run.doors.length;
    ui.wallScale=scale;
  }
  ui.view=geo;
  c.clearRect(0,0,1280,720);
  c.drawImage(ui.land,0,0,1280,720);
  drawCloth(c,run,geo,p);
  c.drawImage(ui.walls,0,0,1280,720);
  ui.baseStep = run.steps;
  return canvas;
}

function prizes(c, run, g, t) {
  const s = g.size / 63;
  for (const cell of run.board.thorns) {
    if (cell !== run.cell) burr(c,...g.point(cell),s*.93);
  }
  for (const cell of run.board.spools) {
    if (run.visited.has(cell)) continue;
    const [x,y]=g.point(cell);
    oval(c,x+2,y+11*s,15*s,6*s,'#452b5733');
    spool(c,x,y+Math.sin(t*3+cell)*2,s*.9);
  }
  floatingStars(c,run,g,t);
}

function rival(c, ui, t) {
  if (!ui.ghost || ui.replay || !ui.run.steps) return;
  const run = ui.run, tape = ui.ghost.tape;
  const n = ghostFrame(tape,run.elapsed);
  const cell = n ? tape[n-1][2] : run.board.start;
  if (cell === run.cell || cell === run.board.exit) return;
  const action=n?tape[n-1][1]:0;
  const from=n>1?tape[n-2][2]:run.board.start;
  const route=ui.ghost.reels.get(n-1);
  const duration=route ? Math.min(490,140+route.length*32) : action>=8 ? 187:96;
  const age=n ? run.elapsed-tape[n-1][0] : duration;
  const [x,y]=position({run:{cell,steps:n,reels:ui.ghost.reels},geo:ui.geo,
    origin:ui.geo.point(from),duration,moved:0},age);
  const [a,b]=ui.geo.point(run.cell);
  if (Math.hypot(x-a,y-b)<ui.geo.size*.52) return;
  c.save();
  c.globalAlpha = .78;
  const hop=Math.sin(Math.min(1,age/duration)*Math.PI);
  hare(c,x,y,ui.geo.size/71,t,action%4,hop,true);
  box(c,x-29,y+10,58,18,7,'#1445a8','white',1.4);
  print(c,'GHOST',x,y+19,13,'white');
  c.restore();
}

export function field(c, ui, now) {
  const { run, geo:g } = ui;
  const t = now / 1000;
  const s = Math.max(.62,g.size/62);
  sky(c,run.board,t);
  c.drawImage(base(ui),0,0,1280,720);
  cascade(c,ui,t);
  const [x,y] = g.point(run.cell);
  const delta = Math.min(1,Math.max(0,(now-ui.moved)/ui.duration));
  const [px,py] = position(ui,now);
  dusk(c,ui,px,py,t);
  dangerMarks(c,run,g,t);
  const cut = chosen(ui, ui.toolHover);
  const hint = ui.screen === 'play' && cut && (ui.toolHover || ui.aimed || (cut.ready && cut.saved>0 && !ui.preview.length));
  drawTrail(c,run,g,[px,py],t,hint && cut.ready ? cut.cost : 0);
  if (hint && ui.paths) showBypass(c,ui,t);
  if (ui.screen==='play') anchor(c,ui,t);
  reeling(c,ui,now);
  for (const [a,b] of run.doors) {
    const [ax,ay] = g.point(a), [bx,by] = g.point(b);
    stamp(c,(ax+bx)/2,(ay+by)/2,s,ay===by?0:Math.PI/2, () => {
      for (const sign of [-1,1]) {
        line(c,[-8,sign*13,0,sign*9,8,sign*13],'#015e4d',4);
        line(c,[-8,sign*13,0,sign*9,8,sign*13],'#a1fb74',2);
      }
    });
  }
  if (ui.preview.length) {
    for (const i of ui.preview) circle(c,...g.point(i),3.8,'#7a57b7','#fff6db',1.4);
  }
  showHunt(c,ui,t);
  prizes(c,run,g,t);
  sunGate(c,...g.point(run.board.exit),Math.max(.79,Math.min(1.2,s*1.13)),t,run.goal!==run.board.exit);
  rival(c,ui,t);
  if (ui.screen==='play' && !ui.preview.length) costAndWarning(c,run,g,hint ? cut : null,t);
  if (hint) {
    cutHint(c,run,g,cut,t,ui.paths);
  }
  const lastAction=run.tape.at(-1)?.[1];
  if (ui.screen==='replay') bursts(c,ui,now);
  const hop = Math.sin(delta*Math.PI) * (lastAction===12 ? .65 : lastAction>=8 ? 2.5:1);
  const bounce = Math.max(0,1-(now-ui.bump)/160);
  const facing=run.steps?run.facing:[3,0,1,2].find(d=>run.board.links[run.cell]&(1<<d));
  const actorScale=Math.max(.72,Math.min(s*1.13,1.21));
  hare(c,px+bounce*4*Math.sin(t*86),py+2,actorScale,t,facing,hop);
  if (ui.screen === 'play' && delta === 1) {
    const above = hint && cut.d%2 ? cut.d===1 : y>188;
    const floating=ui.effects.some(e=>e.cell===run.cell && now-e.at<970 &&
      ['star','spool','thorn','order','locked','dead'].includes(e.kind));
    const label = !floating && (above ? y>181 : y<548);
    playerMarker(c,x,y,facing,actorScale,t,above,label);
  }
  if(ui.screen!=='replay')bursts(c,ui,now);
}
