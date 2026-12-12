import { box, gradient, line, stitch, circle } from '../art/paint.js';

export function drawCloth(c, run, g, p) {
  const { x, y, width, height, dx, dy } = g;
  box(c, x, y, width, height, 0, gradient(c, y, height, p.cloud, p.dusk));
  for (let i = 0; i < run.board.links.length; i++) {
    const [cx, cy] = g.point(i);
    const x0 = cx - dx / 2, y0 = cy - dy / 2;
    if (run.seen.has(i)) {
      box(c, x0 - .4, y0 - .4, dx + .8, dy + .8, 1, run.visited.has(i) ? '#fff9d4' : p.sun);
      if (!run.visited.has(i)) {
        box(c, x0, y0, dx, dy, 0, '#f2ac4626');
        circle(c, cx, cy, 2.3, '#c4864e80');
      }
    } else {
      if ((i % run.board.w + Math.floor(i / run.board.w)) % 2) box(c, x0, y0, dx, dy, 0, '#372f7911');
      line(c, [cx-2,cy-2,cx+2,cy+2], p.trim + '45', 1.6);
      line(c, [cx-2,cy+2,cx+2,cy-2], p.trim + '45', 1.6);
    }
    if (run.board.ice.has(i)) {
      box(c, x0, y0, dx, dy, 2, '#6cdef5a2');
      line(c, [cx-9,cy-4,cx-4,cy,cx-9,cy+4], '#ffffffe5', 2);
      line(c, [cx-2,cy-4,cx+3,cy,cx-2,cy+4], '#ffffffe5', 2);
    }
    stitch(c, x0 + 1, y0 + 1, dx - 2, dy - 2, 3, '#63303b22', 1);
  }
  c.save();
  c.beginPath();
  c.rect(x, y, width, height);
  c.clip();
  for (let u = -height; u < width; u += 5) {
    line(c, [x + u, y, x + u + height, y + height], '#fffcea25', 1.5);
    line(c, [x + u, y + height, x + u + height, y], '#69353508', 1);
  }
  c.restore();
}
