import { geometry } from '../maze/boardGeometry.js';
import { drawCloth } from '../map/surveyedCloth.js';
import { drawWalls } from '../maze/stitchedWalls.js';
import { newRun } from '../run/timedAndCountedRun.js';
import { palette } from '../art/dyedWool.js';
import { floatingIsland } from '../art/floatingIsland.js';
import { sky } from '../art/cloudSea.js';
import { glint,star } from '../art/embroidery.js';
import { ink,paper,gold,print,box,gradient,puff,stitch,oval,circle } from '../art/paint.js';
import { control,over } from '../hud/drawButtons.js';
import { best } from './localBest.js';
import { changes } from './difficultyLadder.js';
import { stitchId } from '../depth/starStitch.js';
import { quilts } from './sixQuilts.js';

// Use the actual first course on each island. The last island previews
// the crown-shaped finale. No screen captures are loaded by the game.
const cards=[];
function model(world) {
  const r=newRun(world===5?179:world*30), b=r.board;
  const c=document.createElement('canvas').getContext('2d');
  c.canvas.width=640;
  c.canvas.height=360;
  c.scale(.5,.5);
  c.lineJoin=c.lineCap='round';
  const g=geometry(b,true),p=palette(world);
  floatingIsland(c,b,g);
  drawCloth(c,r,g,p);
  drawWalls(c,b,g,p);
  star(c,...g.point(b.exit),29,gold,ink);
  circle(c,...g.point(b.start),12,'#ff412b',paper,4);
  return c.canvas;
}

const centers=[218,640,1062];
const records=['Walk 21–32','Walk 32–41','Walk 41–52','Walk 52–63','Walk 63–74','Walk 74–95'];
function island(c,ui,q,t,focus) {
  const p=palette(q),x=centers[q%3],y=q<3?178:454;
  const selected=focus===q;
  const offset=Math.sin(t*1.61+q*1.32)*4-(selected?7:0);
  ui.buttons.push({key:'island'+q,x:x-201,y:y-78,w:402,h:263});
  let cleared=0;
  for(let i=0;i<30;i++)if(best(stitchId(30*q+i,ui.challenge)))cleared++;
  const art=cards[q]??=model(q);
  if(selected) {
    const glow=c.createRadialGradient(x,y,13,x,y,203);
    glow.addColorStop(0,'#fffbabfa');
    glow.addColorStop(.71,'#fffcc66a');
    glow.addColorStop(1,'#fffeaa00');
    oval(c,x,y+30,197,197,glow);
    for(let j=0;j<6;j++){
      glint(c,x+Math.cos(j*1.1)*174,y+Math.sin(j*1.1)*69,8+Math.sin(t*4+j)*4,paper);
    }
  }
  c.drawImage(art,x-205,y-104+offset,410,239);
  puff(c,x-173,y+77,346,85,17,p.deep,ink,p.low);
  stitch(c,x-167,y+83,334,73,12,selected?gold:'#fffad991',1.5);
  puff(c,x-136,y+57,272,43,12,selected?gold:paper,ink,p.low);
  circle(c,x-116,y+79,16,p.face,ink,2.5);
  print(c,q+1,x-116,y+79,19,paper,'center',25,ink,3);
  print(c,quilts[q][0],x+13,y+79,27,ink,'center',226);
  const [rule,note]=changes[q];
  print(c,rule+'  ·  '+note,x,y+119,18,paper,'center',311);
  const scope=(q*30+1)+'–'+(q*30+30);
  const line2=ui.challenge?'Stars 1 › 2 › 3':records[q];
  print(c,'MAZES '+scope+'     /     '+line2+'     /     '+cleared+' of 30',x,y+143,15,'#ffde87','center',310);
}

export function skyAtlas(c,ui,t) {
  sky(c,{world:0},t);
  box(c,0,0,1280,720,0,gradient(c,0,690,'#6cb1f9','#9ed3fa90','#fff4dc99'));
  let focus=Math.floor(ui.atlasIndex/30);
  for(let q=0;q<6;q++) if(over(ui,centers[q%3]-201,(q<3?178:454)-78,402,263))focus=q;
  for(let q=0;q<6;q++)island(c,ui,q,t,focus);
  puff(c,14,10,1252,80,21,paper,ink,'#856346');
  stitch(c,22,18,1236,64,15,'#d19754');
  print(c,'6 SKY ISLANDS',228,50,48,'#f65733','center',379,ink,5);
  print(c,'180 MAZES',571,50,48,gold,'center',265,ink,5);
  const mode=control(c,ui,'challenge',731,22,205,52,ui.challenge?gold:'#9ceece','');
  print(c,ui.challenge?'STAR STITCH':'CLASSIC',834,mode+16,20,ink);
  print(c,ui.challenge?'Tab for Classic':'Tab for Star Stitch',834,mode+38,14,'#8e3946');
  control(c,ui,'grid',947,22,177,52,'#a3ddff','All mazes   G');
  control(c,ui,'resume',1135,22,112,52,paper,'Back  Esc',ink,17);
  box(c,0,658,1280,62,0,ink);
  print(c,'6 ISLANDS, EACH HARDER FOR A REASON',27,689,21,paper,'left',430);
  print(c,ui.challenge?'STARS IN ORDER   /   NO EXTRA STEPS':'WALK PAR   21 → 95   /   36 SPRINTS',721,689,22,gold,'center',484);
  control(c,ui,'daily',1001,667,251,40,gold,'Daily challenge   D',ink,19);
}
