import { circle, oval, stamp, line, poly, ink } from './paint.js';

export function button(c, x, y, r, tint, dark) {
  circle(c, x, y + r * .22, r, dark);
  circle(c, x, y, r, tint, dark, r * .12);
  circle(c, x, y, r * .73, '#57081518', '#fff8bd99', r * .1);
  circle(c, x - r * .25, y - r * .13, r * .15, dark);
  circle(c, x + r * .25, y + r * .13, r * .15, dark);
  line(c, [x - r * .27, y - r * .13, x + r * .22, y + r * .1], '#fff9d9', r * .14);
}

export function daisy(c, x, y, r, tint, rot) {
  stamp(c, x, y, r / 10, rot, () => {
    circle(c, 1, 2, 9, '#4f1d4738');
    for (let i = 0; i < 5; i++) {
      c.rotate(Math.PI * .4);
      oval(c, 0, 5.2, 4, 5, tint);
      oval(c, 0, 7.5, 2, 1.2, '#ffffff85');
    }
    circle(c, 0, 1, 4.1, '#c96029');
    circle(c, 0, 0, 3.9, '#ffcb25');
    circle(c, -1, -1, 1.8, '#fff5b5');
  });
}

export function tuft(c, x, y, s, a, p) {
  stamp(c, x, y, s / 10, a, () => {
    oval(c, 1, 2, 11, 5, '#1e153b30', null, 0, .5);
    oval(c, -4, -2, 4.8, 8.7, p.side, p.low, .8, -.85);
    oval(c, 4, -3, 4.8, 8.7, p.light, p.trim, .8, .69);
    line(c, [-7,-5, 0,1, 7,-6], p.trim, 1);
  });
}

export function star(c, x, y, r, color = '#ffcb26', outline = ink) {
  const pts = [];
  for (let k = 0; k < 10; k++) {
    const f = k % 2 ? r * .57 : r;
    pts.push(x + f * Math.sin(k * Math.PI / 5), y - f * Math.cos(k * Math.PI / 5));
  }
  poly(c, pts, color, outline, Math.max(1, r * .17));
}

export function glint(c, x, y, r, color) {
  poly(c, [x,y-r, x+r*.23,y-r*.2, x+r*.82,y, x+r*.23,y+r*.2,
    x,y+r, x-r*.23,y+r*.2, x-r*.82,y, x-r*.23,y-r*.2], color);
}
