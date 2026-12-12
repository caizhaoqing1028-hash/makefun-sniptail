import { blindEnd } from '../depth/wrongTurnCost.js';
import { exits } from '../maze/walkableRoutes.js';
import { line, print, circle } from '../art/paint.js';

export function dangerMarks(c, run, g, t) {
  const nearby = exits(run.board, run.cell);
  for (const cell of run.seen) {
    if (!blindEnd(run,cell) || cell === run.cell) continue;
    const [x,y] = g.point(cell);
    if (nearby.includes(cell)) {
      circle(c,x,y,15 + 1.5*Math.sin(t*6),'#ce273d','#fff7c4',2.5);
      print(c,'−2',x,y,16,'white');
    } else {
      const r = g.size*.087;
      line(c,[x-r,y-r,x+r,y+r],'#c8534c',3);
      line(c,[x-r,y+r,x+r,y-r],'#c8534c',3);
    }
  }
}
