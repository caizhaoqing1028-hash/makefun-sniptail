import { box, puff, print, ink, paper } from '../art/paint.js';

export function over(ui, x, y, w, h) {
  const p = ui.pointer;
  return p && p.x >= x && p.y >= y && p.x < x + w && p.y < y + h;
}

export function control(c, ui, key, x, y, w, h, fill, label, color = ink, size = 19, radius = 13) {
  const hit = over(ui,x,y,w,h);
  ui.buttons.push({ key, x, y, w, h });
  const yy = hit ? y - 2 : y;
  puff(c,x,yy,w,h,radius,fill,ink,hit ? '#ec9444' : '#78515d');
  if (hit) box(c,x+2,yy+2,w-4,h-4,radius-2,'#ffffff24',paper,2);
  if (label) print(c,label,x+w/2,yy+h/2,size,color,'center',w-12);
  return yy;
}

export function buttonAt(ui, x, y) {
  return ui.buttons.find(b => x >= b.x && x < b.x+b.w && y >= b.y && y < b.y+b.h);
}

export function clock(ms) {
  const whole = Math.floor(ms / 1000);
  return String(Math.floor(whole / 60)).padStart(2,'0') + ':' +
    String(whole % 60).padStart(2,'0') + '.' + Math.floor(ms / 100) % 10;
}

export function formatted(n) {
  return n.toLocaleString('en-US');
}
