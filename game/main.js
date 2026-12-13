import { newRun, perform, glide } from './run/timedAndCountedRun.js';
import { quote } from './tools/yarnRoutes.js';
import { gateCelebration } from './feel/finishAtTheGate.js';
import { stitchId } from './depth/starStitch.js';
import { reelOffer } from './tools/reelBackToFork.js';
import { bypass } from './map/compareShortcuts.js';
import { playTape, replayAction, practiceHere } from './race/inputReplay.js';
import { finishRace } from './race/raceTheWalk.js';
import { rivalRun } from './race/personalGhost.js';
import { wireKeys } from './controls/instantMovement.js';
import { best, finish } from './atlas/localBest.js';
import { wirePointer } from './controls/pointToWalk.js';
import { followRunner, replayDeck } from './race/replayCamera.js';
import { dateKey } from './atlas/sixQuilts.js';
import { field } from './art/playfield.js';
import { collectedLight } from './art/lanternStars.js';
import { chosen, hem } from './hud/cutOrKeep.js';
import { header } from './hud/raceHeader.js';
import { overlays } from './hud/overlays.js';
import { soundKit } from './feel/pluckedYarn.js';
import { emit } from './feel/threadBurst.js';
import { geometry } from './maze/boardGeometry.js';

const canvas = document.getElementById('quilt');
const c = canvas.getContext('2d',{ alpha:false });
const ui = { audio:soundKit(), mute:false, pointer:null, buttons:[], compare:false };
try { ui.mute = localStorage.getItem('sniptail.sound') === 'off'; } catch {}

function clearInput() {
  ui.held = null;
  ui.queued = null;
  ui.path = [];
  ui.preview = [];
}

function start(id) {
  const run = newRun(id);
  clearInput();
  Object.assign(ui, {
    run, geo:geometry(run.board,ui.scenic), screen:'play', ghost:rivalRun(id,best(id)),
    focus:0, aimed:false, toolHover:null, effects:[], buttons:[], baseStep:-1,
    origin:null, moved:-500, bump:-500, duration:98, due:0,
    clock:null, still:null, lastBlock:null, result:null, replay:null, replayDone:false,
    atlasIndex:run.board.index, challenge:run.board.stitch, returnTo:'play',
    race:null, raceAt:null, practice:false
  });
}

function switchTo(screen,now) {
  clearInput();
  ui.buttons = [];
  if (ui.screen === 'play') {
    if (ui.clock != null) ui.run.elapsed = Math.round(now-ui.clock);
    ui.clock = null;
    ui.still = now;
  }
  if (screen === 'play') {
    if (ui.run.steps) ui.clock = now-ui.run.elapsed;
    const waited = now - (ui.still ?? now);
    ui.moved += waited;
    ui.due += waited;
    ui.bump += waited;
    for (const effect of ui.effects) effect.at += waited;
    ui.still = null;
  }
  ui.screen = screen;
}

function advance(action, now, tapeTime) {
  const r = ui.run;
  const from = r.cell;
  const ms = tapeTime ?? (ui.clock == null ? 0 : Math.round(now-ui.clock));
  if (!perform(r,action,ms)) {
    if (ui.lastBlock !== action) {
      ui.audio.play('bump');
      ui.bump = now;
      ui.lastBlock = action;
    }
    ui.path = [];
    ui.due = now+110;
    return;
  }
  if (ui.clock == null && !ui.replay) ui.clock = now;
  ui.lastBlock = null;
  ui.focus = 0;
  ui.aimed = false;
  ui.preview = [];
  ui.origin = ui.geo.point(from);
  ui.moved = now;
  const pull = r.reels.get(r.steps-1);
  const duration = pull ? Math.min(490,140+pull.length*32) : action>=8 ? 187 : 96;
  ui.duration = duration/(ui.replay ? ui.rate : 1);
  ui.due = now + (glide(r)>=0 ? 85 : action>=8 ? duration : 114);
  if (action < 4) ui.audio.play('step',1+(r.steps%4)*.04);
  emit(ui,now);
  if (r.state !== 'playing') {
    if (ui.replay) ui.replayDone = true;
    else if (!ui.practice) ui.result = finish(r);
    if (r.state==='won') ui.race=finishRace(r);
    clearInput();
    gateCelebration(ui,now);
  }
}

function move(now) {
  const r = ui.run;
  const ice = glide(r);
  if (ice >= 0) {
    if (now < ui.due) return;
    if (ui.path[0] === r.cell + [1,r.board.w,-1,-r.board.w][ice]) ui.path.shift();
    else ui.path = [];
    advance(ice,now);
  } else if (ui.queued != null) {
    const dir = ui.queued;
    ui.queued = null;
    if (r.board.links[r.cell] & (1 << dir)) advance(dir,now);
    else if (ui.held != null) advance(ui.held,now);
  } else if (ui.path.length) {
    const dir = [1,r.board.w,-1,-r.board.w].indexOf(ui.path.shift()-r.cell);
    if (dir >= 0) advance(dir,now);
    else ui.path=[];
  } else if (ui.held != null) advance(ui.held,now);
}

function command(key) {
  const now = performance.now();
  const { run:r, screen } = ui;
  if (key === 'sound') {
    ui.mute = !ui.mute;
    ui.audio.enable(ui.mute);
    try { localStorage.setItem('sniptail.sound',ui.mute?'off':'on'); } catch {}
    return;
  }
  if (screen === 'replay') {
    if (key==='practice') {
      clearInput();
      practiceHere(ui,now);
      return;
    }
    if (key === 'stop' || key === 'escape') {
      const stored = ui.original;
      start(stored.run.board.id);
      Object.assign(ui,stored,{screen:'result'});
    } else replayAction(ui,key,now,advance);
    return;
  }
  if (key === 'retry') return start(r.board.id);
  if (screen === 'landing') return;
  if (key === 'resume' || key === 'escape' || (key === 'pause' && screen === 'pause')) {
    const dest = screen === 'play' ? 'pause' : screen === 'pause' ? 'play' :
      screen === 'result' ? 'result' : ui.returnTo;
    return switchTo(dest,now);
  }
  if(screen==='atlas' && (key==='grid' || key==='worlds')) {
    ui.overview=key==='worlds';
    ui.buttons=[];
    return;
  }
  if((screen==='map'||screen==='kit') && (key==='enter'||key==='pause'))return switchTo(ui.returnTo,now);
  if (key==='map' || key==='kit' || key === 'guide' || key === 'atlas' || key==='grid') {
    if (['map','kit','guide','atlas'].includes(screen)) return switchTo(ui.returnTo,now);
    ui.returnTo = screen;
    ui.atlasIndex = r.board.index;
    ui.challenge=r.board.stitch;
    ui.overview=key==='atlas';
    return switchTo(key==='grid'?'atlas':key,now);
  }
  if (key === 'daily') return start(dateKey());
  if (screen === 'atlas') {
    if (key==='cycle' || key==='challenge') {
      ui.challenge=!ui.challenge;
      ui.audio.play('click');
      return;
    }
    if (ui.overview && (key==='enter'||key.startsWith('island'))) {
      const world=key==='enter'?Math.floor(ui.atlasIndex/30):Number(key.slice(6));
      const first=world*30;
      const next=Array.from({length:30},(_,i)=>first+i).find(i=>!best(stitchId(i,ui.challenge)));
      ui.atlasIndex=r.board.world===world && r.state==='playing' && !r.board.daily ?
        r.board.index : next??first;
      ui.overview=false;
      ui.buttons=[];
      ui.audio.play('click');
      return;
    }
    if (key === 'enter') return start(stitchId(ui.atlasIndex,ui.challenge));
    if (key.startsWith('level')) return start(stitchId(Number(key.slice(5)),ui.challenge));
  }
  if (screen === 'result') {
    if (key==='compare' && ui.race) {
      ui.raceAt=ui.raceAt==null ? now : null;
      ui.audio.play('click');
      return;
    }
    if (key === 'enter' || key === 'next') {
      if (r.state === 'lost') return start(r.board.id);
      if (r.board.daily || r.board.index === 179) return command('atlas');
      return start(stitchId(r.board.index+1,r.board.stitch));
    }
    if (key === 'watch') {
      if (!ui.replayDone) ui.original = { run:r, result:ui.result, race:ui.race, practice:ui.practice };
      start(r.board.id);
      ui.screen = 'replay';
      ui.practice=ui.original.practice;
      ui.replay = r.tape;
      Object.assign(ui,{frameTime:now, cursor:0, frozen:false, rate:2});
      const fault=r.faults.at(-1);
      if (r.state==='lost' && fault) replayAction(ui,'seek-'+(fault.move-1),now,advance);
    }
    return;
  }
  if (screen !== 'play') return;
  if(key.startsWith('yarn')) {
    const offer=quote(r,Number(key.slice(4)));
    clearInput();
    ui.toolHover=null;
    if(offer.ready&&glide(r)<0)advance(offer.action,now);
    else {ui.bump=now;ui.audio.play('bump')}
    return;
  }
  if (key==='view') {
    ui.scenic=!ui.scenic;
    ui.geo=geometry(r.board,ui.scenic);
    ui.baseStep=-1;
    ui.origin=null;
    ui.preview=[];
    ui.audio.play('click');
    return;
  }
  if (key === 'compare') {
    ui.compare=!ui.compare;
    ui.audio.play('click');
    return;
  }
  if (key === 'pause') return switchTo('pause',now);
  if (key === 'walk' || key === 'move') {
    ui.lastBlock = null;
    if (key === 'move' && glide(r)>=0) ui.queued = ui.held;
    else ui.queued = null;
    return move(now);
  }
  if (key === 'cycle' && r.options.length) {
    ui.toolHover=null;
    clearInput();
    ui.focus = (ui.focus+1)%r.options.length;
    ui.aimed = true;
    ui.audio.play('click');
  }
  if (key === 'reel') {
    clearInput();
    ui.toolHover=null;
    if (glide(r)<0 && reelOffer(r)?.ready) advance(12,now);
    else { ui.bump=now; ui.audio.play('bump'); }
    return;
  }
  if (key === 'snip' || key === 'leap') {
    const cut = chosen(ui,key);
    clearInput();
    ui.toolHover=null;
    if (!cut || !cut.ready || glide(r) >= 0) {
      ui.audio.play('bump');
      ui.bump = now;
      return;
    }
    advance((key==='snip' ? 4 : 8)+cut.d,now);
  }
}

function frame(now) {
  if (ui.screen === 'play') {
    if (ui.clock != null) ui.run.elapsed = Math.max(ui.run.elapsed,Math.round(now-ui.clock));
    if (now >= ui.due) move(now);
  } else if (ui.screen === 'landing' && now >= ui.until) {
    ui.screen = 'result';
  } else if (ui.screen === 'replay') {
    playTape(ui,now,advance);
  }
  ui.buttons = [];
  c.lineJoin = c.lineCap = 'round';
  if (ui.screen === 'atlas') {
    overlays(c,ui,now);
  } else if (ui.screen === 'replay') {
    followRunner(c,ui,ui.frozen ? ui.freezeAt : now,field);
    replayDeck(c,ui);
  } else {
    const active = ui.screen==='play' && ui.compare && chosen(ui,ui.toolHover);
    if (ui.compared !== active) {
      ui.compared=active;
      ui.paths=bypass(ui.run,active);
    }
    field(c,ui,ui.still ?? now);
    header(c,ui);
    hem(c,ui);
    collectedLight(c,ui,now);
    overlays(c,ui,now);
  }
  requestAnimationFrame(frame);
}

const wake = () => ui.audio.enable(ui.mute);
start(0);
wireKeys(ui,command,wake);
wirePointer(canvas,ui,command,wake);
requestAnimationFrame(frame);
