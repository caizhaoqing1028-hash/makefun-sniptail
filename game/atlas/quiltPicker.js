import { quilts } from './sixQuilts.js';
import { best } from './localBest.js';
import { control } from '../hud/drawButtons.js';
import { palette } from '../art/dyedWool.js';
import { print, ink, box, paper, stitch, gold } from '../art/paint.js';
import { star } from '../art/embroidery.js';

export function pickQuilt(c,ui) {
  box(c,40,37,1200,642,32,paper,ink,5);
  stitch(c,51,48,1178,620,22,'#c5905b',2);
  print(c,'THE QUILT ATLAS',79,87,37,ink,'left');
  print(c,'96 mazes  /  6 quilts  /  Every fourth maze is a sprint.',80,125,18,'#8b4654','left');
  control(c,ui,'daily',790,68,250,52,'#ffca45','Daily challenge   D');
  control(c,ui,'resume',1052,68,146,52,'#a4e696','Back   Esc');
  let cleared = 0, total = 0, stars = 0;
  quilts.forEach(([name],q) => {
    const y = 159 + q*74, p = palette(q);
    box(c,76,y,126,55,13,p.low,ink,2.5);
    print(c,name,139,y+27,16,paper,'center',115);
    for (let k=0; k<16; k++) {
      const n = q*16+k, x = 215 + k*61.8;
      const data = best(n);
      const selected = ui.atlasIndex === n;
      const shade = data ? '#fff099' : k%4 === 3 ? p.light : '#ffedd0';
      const yy = control(c,ui,'level'+n,x,y,54,52,selected?'#ffc339':shade,'',ink,16,11);
      if (selected) box(c,x-3,yy-3,60,61,13,null,'#ee3d3d',3);
      print(c,n+1,x+27,yy+21,20);
      if (data) {
        cleared++;
        total += data.medals;
        stars += data.stars;
        for (let j=0; j<data.medals; j++) star(c,x+27+(j-(data.medals-1)/2)*13,yy+39,6,gold,ink);
      } else print(c,k%4===3?'FAST':'·',x+27,yy+40,11);
    }
  });
  print(c,cleared+' / 96 cleared    '+total+' / 288 medals    '+stars+' / 288 stars',80,633,19,ink,'left');
  print(c,'Arrows to pick   /   Enter to start',1193,633,18,'#8f4a41','right');
}
