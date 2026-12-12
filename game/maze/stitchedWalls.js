import { gradient, line, box, oval, stamp } from '../art/paint.js';
import { button, daisy, tuft } from '../art/embroidery.js';
import { stream } from './seededPassages.js';
import { edgeId } from './walkableRoutes.js';

export function borderGarden(c, p, seed) {
  const random = stream(seed ^ 731);
  box(c, 0, 0, 1280, 720, 0, gradient(c, 90, 530, p.trim, p.low, p.deep));
  for (let k = -10; k < 1310; k += 20) {
    for (const y of [102, 601]) {
      oval(c, k, y + random() * 9, 17, 14, random() < .5 ? p.side : p.face, p.low, 1.5);
      tuft(c, k, y + 2, 13, random() * 6, p);
      if (random() < .27) daisy(c, k, y, 8 + 5 * random(), random() < .5 ? p.flower : '#fff4c9', random());
    }
  }
  for (let y = 110; y < 620; y += 19) {
    for (const x of [5, 1274]) {
      oval(c, x, y, 22, 15, random() < .55 ? p.side : p.face, p.low, 1.5);
      tuft(c, x + 5, y + 3, 15, random() * 6, p);
      if (random() < .4) daisy(c, x, y, 7 + random() * 9, random() < .5 ? p.flower : '#fff4c9', random());
    }
  }
}

function layout(b, g) {
  const { x, y, dx, dy } = g;
  const path = new Path2D();
  const joints = new Map(), clips = [];
  function add(col, row, vertical, gilt) {
    const ax = x + col * dx, ay = y + row * dy;
    const bx = ax + (vertical ? 0 : dx), by = ay + (vertical ? dy : 0);
    path.moveTo(ax, ay);
    path.lineTo(bx, by);
    for (const [cx, cy] of [[ax, ay],[bx, by]]) {
      const key = Math.round(cx) + Math.round(cy) * 2000;
      const joint = joints.get(key) || { cx, cy, n: 0 };
      joint.n++;
      joints.set(key, joint);
    }
    if (gilt) clips.push([(ax + bx) / 2, (ay + by) / 2, vertical]);
  }
  for (let i = 0; i < b.links.length; i++) {
    const col = i % b.w, row = Math.floor(i / b.w);
    if (!col) add(col, row, true);
    if (!row) add(col, row, false);
    if (!(b.links[i] & 1)) add(col + 1, row, true, b.gold.has(edgeId(i, i + 1)));
    if (!(b.links[i] & 2)) add(col, row + 1, false, b.gold.has(edgeId(i, i + b.w)));
  }
  return { path, joints, clips };
}

export function drawWalls(c, board, g, p) {
  const { path, joints, clips } = layout(board, g);
  const w = g.thickness;
  const band = (dy, amount, tint) => {
    c.save();
    c.translate(0, dy * w);
    c.strokeStyle = tint;
    c.lineWidth = w * amount;
    c.stroke(path);
    c.restore();
  };
  band(.46, 1.36, '#39154315');
  band(.37, 1.28, '#39154320');
  band(.29, 1.2, '#30123840');
  band(.16, 1.13, p.deep);
  band(.05, 1.14, p.deep);
  band(.19, .99, p.low);
  band(.09, 1, p.side);
  band(-.06, 1.07, p.deep);
  band(-.08, .94, p.face);
  band(-.14, .79, p.light);
  band(-.07, .66, p.face);
  band(.04, .45, '#18274413');
  c.setLineDash([w * .25, w * .26]);
  band(-.01, .115, p.trim + '9d');
  band(-.08, .09, '#ffffccda');
  c.setLineDash([]);
  for (const { cx, cy, n } of joints.values()) {
    const random = stream((board.seed ^ (Math.round(cx)*31337) ^ (Math.round(cy)*73571)) || 1);
    const r = random();
    if (n === 1) {
      button(c, cx, cy - .1*w, w * .39, p.light, p.low);
    } else if (r < .26 || n >= 3) {
      tuft(c, cx, cy - .08*w, w * .58, random() * 6, p);
      if (r < .39) daisy(c, cx + w*.16, cy - .22*w, .53*w,
        random() < .52 ? '#fff7d8' : p.flower, r * 8);
    }
  }
  for (const [cx, cy, vertical] of clips) {
    stamp(c, cx, cy - w*.06, w / 20, vertical ? 0 : Math.PI/2, () => {
      box(c, -11, -8, 22, 16, 3, '#f5a62b', '#884a28', 2);
      line(c, [-9,-4,9,-4], '#fff58c', 3);
      line(c, [-9,3,9,3], '#bd5b24', 2);
    });
  }
}
