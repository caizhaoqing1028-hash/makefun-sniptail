import { box, circle, poly, line, oval, print, stamp, gold, gradient, ink } from './paint.js';
import { glint, star } from './embroidery.js';

export function sunGate(c, x, y, s, t, locked) {
  stamp(c, x, y, s, 0, () => {
    const light = c.createRadialGradient(0,0,6,0,0,61);
    light.addColorStop(0, '#ffffba');
    light.addColorStop(.52, '#ffcc3388');
    light.addColorStop(1, '#ffe62a00');
    circle(c, 0, 0, 61, light);
    stamp(c, 0, 0, 1, t * .25, () => {
      for (let i=0; i<16; i++) {
        c.rotate(Math.PI/8);
        poly(c, [-5,14,0,48+4*Math.sin(t*3+i),5,14], '#fff8abbd');
      }
    });
    oval(c, 0, 20, 32, 10, '#5a2a4944');
    box(c, -26,-24,52,48,[25,25,3,3], '#ee8b19', ink, 3.4);
    box(c, -24,-25,48,45,[24,24,3,3], gradient(c,-18,38,'#fff28a',gold,'#ff9b1c'), '#fff7ba', 2.4);
    box(c, -16,-16,32,38,[17,17,0,0], gradient(c,-18,42,'#ab3238','#f87529','#ffed43'), '#973135', 2.5);
    box(c, -29,16,58,9,4,'#ffc223',ink,2.8);
    line(c, [-24,19,24,19], '#fffbae',2.5);
    if (locked) {
      box(c,-8,-12,16,16,8,'#3b234e','#fff1ad',3);
      box(c,-14,-6,28,20,4,'#5f4273',ink,2.5);
      circle(c,0,1,3.5,gold);
      line(c,[0,1,0,7],gold,3);
    } else star(c, 0,-1,12+Math.sin(t*5), '#fffac4', '#ae491b');
    for (const flip of [-1,1]) {
      for (let j=0; j<3; j++) circle(c,flip*20,-6+j*9,2.1,'#fffde5');
      glint(c, flip*31, Math.sin(t*2+flip)*9-5, 6+Math.cos(t*4)*2, 'white');
    }
    if (!locked) for (let j=0; j<2; j++) for (let i=0; i<8; i++) {
      box(c,-16 + i*4,8 + j*4,4.2,4.2,0,(j+i)%2 ? '#fff' : ink);
    }
  });
  const ly = y - 26*s - 12;
  box(c, x-36,ly-14,72,28,9,'#ffce29',ink,3);
  print(c, 'EXIT',x,ly,21,ink);
}
