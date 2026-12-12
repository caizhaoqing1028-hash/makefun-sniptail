import { circle, oval, line, poly, box, stamp, ink, gradient, print, red } from './paint.js';

export function hare(c, x, y, s, time, d, hop = 0, ghost = false) {
  const cream = ghost ? '#b2fcff' : '#fffdf0';
  const shade = ghost ? '#4bb2fa' : '#f3c9bc';
  const outline = ghost ? '#214a9f' : '#502a38';
  const scarf = ghost ? '#167add' : red;
  const tilt = d === 2 ? -1 : 1;
  oval(c, x, y + 14*s, 20*s, 7*s, '#44233540');
  stamp(c, x, y - 11 * s * hop, s, 0, () => {
    c.scale(tilt * (1 - .08*hop), 1 + hop*.1 + Math.sin(time*4)*.024);
    c.rotate(hop * .13);
    oval(c, -16, 8, 8, 7, cream, outline, 2.6);
    oval(c, -8-hop*4, 15, 8, 5, shade, outline, 2.7, -.2);
    oval(c, 9+hop*5, 15, 8, 5, shade, outline, 2.7, .2);
    oval(c, 0, 5, 15, 12, cream, outline, 3);
    poly(c, [-10,3,-20,9,-34,0,-29,-2,-33,-9,-22,-5,-9,-9], scarf, outline, 2.7);
    line(c, [-25,-4,-22,2], '#ffdd83', 2.5);
    oval(c, 0, 6, 16, 5.5, scarf, outline, 2.5);
    circle(c, 5, 8, 3.5, '#ffd82c', outline, 1.6);
    for (const flip of [-1,1]) {
      const a = .26 * flip - .22 * hop + .07 * Math.sin(time * 4 + flip);
      const earX = flip * 10 - 4 * hop;
      oval(c, earX, -27, 7.5, 17, cream, outline, 3, a);
      oval(c, earX, -28, 3.5, 11, ghost ? shade : '#ff978c', null, 0, a);
    }
    oval(c, 0, -7, 20, 15.2, gradient(c, -7, 15, cream, cream, shade), outline, 3.2);
    const face = (d === 0 || d === 2) ? 3 : 0;
    const blink = Math.sin(time * 2.6) > .982;
    for (const flip of [-1,1]) {
      oval(c, face + flip * 11, -3, 4, 2.6, ghost ? shade : '#ff9683');
      oval(c, face + flip * 7, -8, 2.7, blink ? .8 : 4, ink);
      if (!blink) circle(c, face + flip * 7 - .5, -9.3, .94, 'white');
    }
    line(c, [face-3,-2,face-1.5,-1,face,-3,face+1.5,-1,face+3,-2], ink, 1.5);
    oval(c, face, -4, 1.8, 1.2, '#85344c');
  });
}

export function playerMarker(c, x, y, d, s, t, above, label) {
  const a = Math.PI * d / 2;
  const dist = s * 30 + 2*Math.sin(t*6);
  stamp(c, x + dist*Math.cos(a), y + dist*Math.sin(a), .84, a, () => {
    poly(c, [-6,-8,7,0,-6,8], '#fe4036', '#fffce3', 3);
  });
  if (!label) return;
  const pos = above ? -1 : 1;
  const yy = y + pos * (above ? 43*s + 14 : 23*s + 14);
  box(c, x-27, yy-12, 54, 24, 10, '#c52339', '#fffad5', 2);
  poly(c, [x-6,yy-pos*10,x,yy-pos*17,x+6,yy-pos*10], '#c52339');
  print(c, 'YOU', x, yy, 15, '#fffbe6');
}
