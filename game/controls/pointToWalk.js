import { across, exits, pathTo } from '../maze/walkableRoutes.js';
import { buttonAt } from '../hud/drawButtons.js';
import { chosen } from '../hud/cutOrKeep.js';

function screenPoint(canvas,event) {
  const rect = canvas.getBoundingClientRect();
  return { x:(event.clientX-rect.left)*1280/rect.width, y:(event.clientY-rect.top)*720/rect.height };
}

// A nearby click can round a corner. A distant click steers down one lane.
export function steer(run,target) {
  const b = run.board;
  const route = pathTo(b,run.cell,target);
  if (route.length <= 5) return route;
  const dx = target % b.w - run.cell % b.w;
  const dy = Math.floor(target/b.w) - Math.floor(run.cell/b.w);
  const dirs = [dx < 0 ? 2:0,dy < 0 ? 3:1];
  if (Math.abs(dy) > Math.abs(dx)) dirs.reverse();
  const d = dirs.find(k => (k%2 ? dy : dx) && (b.links[run.cell] & (1<<k)));
  let cell = run.cell;
  const path = [];
  if (d == null) return path;
  while (path.length < 7 && (b.links[cell] & (1<<d))) {
    cell = across(b,cell,d);
    path.push(cell);
    if (cell === b.exit || exits(b,cell).length !== 2 || b.thorns.has(cell)) break;
  }
  return path;
}

export function wirePointer(canvas, ui, command, wake) {
  function inspect(e) {
    const { x,y } = ui.pointer = screenPoint(canvas,e);
    const button = buttonAt(ui,x,y);
    const cell = ui.geo.hit(x,y);
    const play = ui.screen === 'play';
    ui.toolHover = button && (button.key.startsWith('yarn')||['snip','leap','reel'].includes(button.key)) ? button.key : null;
    const cut = chosen(ui);
    const target = play && cut?.ready && (cut.saved > 0 || ui.aimed) && cell === cut.target;
    canvas.style.cursor = button || target ? 'pointer' : play && cell >= 0 ? 'crosshair' : 'default';
    ui.preview = play && !target && !button && cell >= 0 && !ui.path.length
      ? steer(ui.run,cell) : [];
    return { button, cell, target };
  }
  canvas.addEventListener('pointermove',inspect);
  canvas.addEventListener('pointerleave',() => { ui.pointer=null; ui.preview=[]; ui.toolHover=null; });
  canvas.addEventListener('pointerdown',e => {
    if (e.button !== 0) return;
    wake();
    const { button, cell, target } = inspect(e);
    if (button) return command(button.key);
    if (ui.screen !== 'play' || cell < 0) return;
    if (target) return command(chosen(ui).type);
    ui.path = steer(ui.run,cell);
    ui.preview = [];
    command('walk');
  });
}
