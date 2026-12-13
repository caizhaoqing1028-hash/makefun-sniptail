import { arrowPick } from '../atlas/difficultyLadder.js';

const directions = {
  ArrowRight:0, KeyD:0, ArrowDown:1, KeyS:1,
  ArrowLeft:2, KeyA:2, ArrowUp:3, KeyW:3
};
const keys = {
  KeyP:'pause', KeyR:'retry', KeyL:'atlas', KeyH:'guide', KeyM:'sound',
  KeyV:'watch', KeyE:'leap', KeyF:'reel', KeyC:'compare', KeyB:'practice', Space:'snip', Tab:'cycle',
  Escape:'escape', Enter:'enter', F1:'guide', KeyQ:'view', KeyG:'grid',KeyN:'map',KeyT:'kit',
  Digit1:'snip',Digit2:'leap',Digit3:'reel',Digit4:'yarn0',Digit5:'yarn1',Digit6:'yarn2',
  Digit7:'yarn3',Digit8:'yarn4',Digit9:'yarn5',Digit0:'yarn6',Minus:'yarn7',Equal:'yarn8'
};

export function wireKeys(ui, command, wake) {
  window.addEventListener('keydown',e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const d = directions[e.code];
    if (d == null && !keys[e.code]) return;
    e.preventDefault();
    if (e.repeat) return;
    wake();
    if (ui.screen==='replay' && (d===0 || d===2)) return command(d===2?'previous':'forward');
    if (e.code === 'KeyD' && ['atlas','pause'].includes(ui.screen)) return command('daily');
    if (d == null) return command(keys[e.code]);
    if (ui.screen === 'atlas') {
      ui.pointer = null;
      if (ui.overview) {
        const current=Math.floor(ui.atlasIndex/30);
        ui.atlasIndex=30*((current+[1,3,5,3][d])%6);
      } else ui.atlasIndex = arrowPick(ui.atlasIndex,d);
      return;
    }
    if (ui.screen !== 'play') return;
    ui.held = d;
    ui.path = [];
    command('move');
  });
  window.addEventListener('keyup',e => {
    if (directions[e.code] === ui.held) ui.held = null;
  });
  window.addEventListener('blur',() => {
    ui.held = null;
    if (ui.screen === 'play' && ui.run.steps) command('pause');
  });
}
