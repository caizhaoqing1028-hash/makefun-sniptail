import { newRun, perform } from '../run/timedAndCountedRun.js';

// The replay owns a separate run. Keep its visited tiles, seams and yarn,
// but discard the recorded future and resume on the exact last input.
export function practiceHere(ui,now) {
  const r=ui.run;
  r.elapsed=r.tape.at(-1)?.[0] ?? 0;
  Object.assign(ui,{
    screen:'play', practice:true, replay:null, replayDone:false, result:null,
    clock:r.steps ? now-r.elapsed : null, baseStep:-1, effects:[], buttons:[],
    moved:now-500, due:now+115, origin:null, still:null, toolHover:null
  });
}

function seek(ui,index,now,advance) {
  if (index<0 || index>ui.replay.length) return;
  const copy=newRun(ui.run.board.id);
  for (const [ms,action] of ui.replay.slice(0,Math.max(0,index-1))) perform(copy,action,ms);
  copy.events.length=0;
  Object.assign(ui,{run:copy,effects:[],baseStep:-1,moved:-500,origin:null,frozen:true,freezeAt:now});
  if (index>0) {
    const [ms,action]=ui.replay[index-1];
    advance(action,now,ms);
    // The motion lives inside the selected move. Leave its timestamp intact.
    const age = action===12 ? ui.duration*.57 : action>=4 ? ui.duration*1.18 : ui.duration;
    ui.moved -= age;
    for (const e of ui.effects) e.at -= age;
  }
  ui.cursor=ui.run.elapsed;
}

export function replayAction(ui, key, now, advance) {
  if (key === 'toggle' || key === 'pause' || key === 'snip') {
    if (ui.frozen) {
      const held=now-ui.freezeAt;
      ui.moved+=held;
      for (const e of ui.effects) e.at+=held;
    } else ui.freezeAt=now;
    ui.frozen = !ui.frozen;
  } else if (key === 'rate' || key === 'leap') {
    ui.rate = ui.rate===2 ? .5 : ui.rate * 2;
  } else if (key==='cycle') {
    let i=ui.replay.findIndex((row,k)=>k>=ui.run.steps && row[1]>=4);
    if (i<0) i=ui.replay.findIndex(row=>row[1]>=4);
    if (i>=0) seek(ui,i+1,now,advance);
  } else if (key.startsWith('seek-')) {
    seek(ui,Number(key.slice(5)),now,advance);
  } else if (key === 'previous' || key === 'forward') {
    seek(ui,Math.max(0,ui.run.steps+(key==='previous'?-1:1)),now,advance);
  }
  ui.frameTime = now;
}

export function playTape(ui,now,advance) {
  if (!ui.frozen) {
    ui.cursor += Math.max(0,now-ui.frameTime)*ui.rate;
    while (ui.replay[ui.run.steps]?.[0] <= ui.cursor) {
      const [ms,action] = ui.replay[ui.run.steps];
      const before = ui.run.steps;
      advance(action,now,ms);
      if (ui.run.steps === before) throw Error('Replay diverged at step '+before);
    }
    if (ui.run.state === 'playing') ui.run.elapsed = Math.round(ui.cursor);
  }
  ui.frameTime = now;
}
