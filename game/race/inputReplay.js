import { newRun, perform } from '../run/timedAndCountedRun.js';

export function replayAction(ui, key, now, advance) {
  if (key === 'toggle' || key === 'pause' || key === 'snip') {
    ui.frozen = !ui.frozen;
  } else if (key === 'rate' || key === 'leap') {
    ui.rate = ui.rate===2 ? .5 : ui.rate * 2;
  } else if (key === 'previous' || key === 'forward') {
    const index = Math.max(0,Math.min(ui.replay.length,ui.run.steps+(key==='previous'?-1:1)));
    ui.frozen = true;
    if (index < ui.run.steps) {
      const copy = newRun(ui.run.board.id);
      for (const [ms,action] of ui.replay.slice(0,index)) perform(copy,action,ms);
      copy.events.length = 0;
      ui.run = copy;
      ui.effects = [];
      ui.baseStep = -1;
      ui.moved = -500;
    } else if (index > ui.run.steps) {
      const [ms,action] = ui.replay[index-1];
      advance(action,now,ms);
    }
    ui.cursor = ui.run.elapsed;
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
