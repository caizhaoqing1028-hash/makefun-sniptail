import { box, line, oval, poly, circle, stamp, ink, gold, gradient } from './paint.js';
import { star, glint } from './embroidery.js';

export function spool(c, x, y, scale, angle = -.33) {
  stamp(c, x, y, scale, angle, () => {
    box(c, -10, -13, 20, 26, 5, '#bd213c', ink, 3);
    for (let i = 0; i < 5; i++) {
      line(c, [-9, -6 + i*4, 9, -9 + i*4], '#f6463f', 4);
      line(c, [-5, -7 + i*4, 2, -8 + i*4], '#ff9971', 2);
    }
    for (const dy of [-14, 9]) box(c, -14, dy, 28, 7, 3.5, '#f29229', ink, 2.4);
    oval(c, 0, -14, 13, 4, '#ffda64', ink, 2);
    oval(c, 0, -14, 4, 1.9, '#a4552a');
    line(c, [-8,11,6,11], '#fff7ac', 1.5);
    line(c, [10,4,15,2,19,7], '#e02831', 2.7);
  });
}

export function scissors(c, x, y, scale, angle = -.55) {
  stamp(c, x, y, scale, angle, () => {
    for (const flip of [-1, 1]) {
      c.scale(1, flip);
      poly(c, [-9,5, 1,-4, 20,-8, 17,-4, -6,10], '#ffffee', ink, 2.5);
      circle(c, -10, 7, 6.5, '#ff513b', ink, 2.5);
      circle(c, -10, 7, 2.9, '#672948');
      c.scale(1, flip);
    }
    circle(c, 0, 0, 3.3, gold, ink, 1.5);
  });
}

export function wings(c, x, y, scale) {
  stamp(c, x, y, scale, 0, () => {
    poly(c, [-20,-6,-8,-5,13,-14,21,-13,11,-4,15,-3,6,3,9,4,1,10,-8,11,-14,8],
      gradient(c,-8,20,'#fffef5','#92f7fe','#4c99ed'), ink, 2.5);
    line(c, [-13,5,1,-1,11,-4], '#3566b3', 1.8);
  });
}

export function treasure(c, x, y, scale, t) {
  stamp(c, x, y, scale, Math.sin(t) * .13, () => {
    star(c, 0, 1, 20, '#da5a1b', '#65233c');
    star(c, 0, -2, 18, gold, '#fff3a8');
    circle(c, -4, -2, 2, ink);
    circle(c, 4, -2, 2, ink);
    line(c, [-2,2,0,3,2,2], ink, 1.3);
    glint(c, 13, -15, 4 + Math.sin(t * 3)*2, '#fff');
  });
}

export function burr(c, x, y, scale) {
  stamp(c, x, y, scale, 0, () => {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const r = i % 2 ? 10 : 18;
      pts.push(r * Math.cos(i * Math.PI / 8), r * Math.sin(i * Math.PI / 8));
    }
    poly(c, pts, '#683459', ink, 2);
    oval(c, 0, -1, 9, 8, '#ba3261');
    for (const dx of [-4, 4]) oval(c, dx, -2, 3.6, 2.1, '#fff5dd', null, 0, -dx*.15);
    line(c, [-3,5,0,3,3,5], ink, 1.6);
  });
}
