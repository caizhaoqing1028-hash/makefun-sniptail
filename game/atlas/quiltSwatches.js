import { buildQuilt } from '../maze/placeRewardsAndHazards.js';
import { box, line, circle, paper, ink, gold, stamp, gradient } from '../art/paint.js';
import { star, daisy, button, glint } from '../art/embroidery.js';
import { scissors, burr, wings } from '../art/sewingKit.js';

const swatches = new Map();

export function sampleBoard(number) {
  if (!swatches.has(number)) swatches.set(number,buildQuilt(number));
  return swatches.get(number);
}

function motif(c, q, x, y, p) {
  circle(c,x,y+4,26,ink);
  circle(c,x,y,26,p.light,ink,3);
  circle(c,x,y,21,paper,p.side,1.6);
  if (q===0) scissors(c,x,y,.95);
  if (q===1) burr(c,x,y,1.04);
  if (q===2) {
    button(c,x,y,15,gold,'#a94d1e');
    glint(c,x+9,y-10,6,'white');
  }
  if (q===3) {
    stamp(c,x,y,1,0,()=>{
      for (let k=0;k<6;k++) {
        c.rotate(Math.PI/3);
        line(c,[0,0,0,16],p.trim,3.3);
        line(c,[-5,11,0,7,5,11],p.trim,2.6);
      }
    });
  }
  if (q===4) wings(c,x,y,1);
  if (q===5) star(c,x,y,17,gold,'#aa4424');
}

function previewImage(board, p) {
  const canvas=document.createElement('canvas');
  canvas.width=350;
  canvas.height=200;
  const c=canvas.getContext('2d');
  c.scale(2,2);
  c.lineCap=c.lineJoin='round';
  const dx=161/board.w, dy=86/board.h;
  box(c,2,2,171,96,9,gradient(c,0,96,'#6eb9ed','#f4fbfa'),p.deep,3);
  const path=new Path2D();
  for(let i=0;i<board.links.length;i++){
    if(!board.mask[i])continue;
    const x=7+(i%board.w)*dx, y=7+Math.floor(i/board.w)*dy;
    box(c,x,y,dx+.36,dy+.36,0,p.sun);
    if(!board.mask[i-board.w]){path.moveTo(x,y);path.lineTo(x+dx,y)}
    if(!(i%board.w)||!board.mask[i-1]){path.moveTo(x,y);path.lineTo(x,y+dy)}
    if (!(board.links[i]&1)) {
      path.moveTo(x+dx,y);
      path.lineTo(x+dx,y+dy);
    }
    if (!(board.links[i]&2)) {
      path.moveTo(x,y+dy);
      path.lineTo(x+dx,y+dy);
    }
    if (board.stars.has(i)) star(c,x+dx/2,y+dy/2,4.7,gold,'#884d26');
  }
  c.lineWidth=2.7;
  c.strokeStyle=p.deep;
  c.stroke(path);
  c.translate(0,-.6);
  c.strokeStyle=p.face;
  c.lineWidth=1.65;
  c.stroke(path);
  circle(c,10,90,4.4,'#ff463e',ink,1.4);
  star(c,165,9,8,gold,ink);
  return canvas;
}

const texture = new Map();
export function swatch(c, x, id, p) {
  const b=sampleBoard(id);
  if (!texture.has(id)) texture.set(id,previewImage(b,p));
  c.drawImage(texture.get(id),x+11,191,175,100);
  motif(c,b.world,x+98,284,p);
  daisy(c,x+18,194,8,p.flower,-.3);
  daisy(c,x+176,287,7,p.flower,.3);
}
