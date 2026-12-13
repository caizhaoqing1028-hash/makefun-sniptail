import { quilts } from './sixQuilts.js';
import { best } from './localBest.js';
import { stitchId } from '../depth/starStitch.js';
import { changes, areaBand } from './difficultyLadder.js';
import { sampleBoard, swatch } from './quiltSwatches.js';
import { control, over, formatted } from '../hud/drawButtons.js';
import { palette } from '../art/dyedWool.js';
import { print, ink, box, paper, stitch, gold, puff, line, gradient } from '../art/paint.js';
import { star } from '../art/embroidery.js';
import { skyAtlas } from './skyAtlas.js';

function patch(c, ui, x, q, focus) {
  const p = palette(q);
  const id = q === Math.floor(focus/16) ? focus : q*16;
  const highlighted = id === focus;
  const y = highlighted ? 116 : 121;
  puff(c,x,y,197,490,21,gradient(c,y,487,p.low,p.side,p.face),ink,p.deep);
  stitch(c,x+6,y+6,185,478,16,highlighted ? gold:'#fff4d9a0',1.6);
  print(c,'ISLAND 0'+(q+1),x+98,144,14,p.light,'center',143);
  print(c,quilts[q][0],x+98,170,23,paper,'center',174);
  swatch(c,x,id,p);
  print(c,changes[q][0],x+98,331,25,paper,'center',176,ink,3);
  print(c,changes[q][1],x+98,358,16,paper,'center',173,ink,2.5);
  const rating = areaBand(id);
  for (let k=0; k<6; k++) {
    box(c,x+17+k*27.7,377,24,9,3,k<rating ? gold : p.deep,ink,1.2);
  }
  for (let k=0;k<16;k++) {
    const index=q*16+k;
    const data=best(stitchId(index,ui.challenge));
    const left=x+12+(k%4)*44, top=399+Math.floor(k/4)*49;
    const selected=index===focus;
    const fast=!ui.challenge && k%4===3;
    const tint=data?'#fff691':fast?'#ffcc82':'#fff8e1';
    const yy=control(c,ui,'level'+index,left,top,40,39,selected?gold:tint,'',ink,16,9);
    if (selected) box(c,left-2,yy-2,44,47,10,null,'#fffbea',3);
    print(c,index+1,left+20,yy+(data||fast?14:20),18);
    if (data) {
      for(let j=0;j<data.medals;j++) star(c,left+20+(j-(data.medals-1)/2)*10,yy+29,4.7,gold,ink);
    } else if(fast) print(c,'FAST',left+20,yy+29,10,'#892736');
  }
}

export function pickQuilt(c,ui,now) {
  if(ui.overview)return skyAtlas(c,ui,now/1000);
  box(c,0,0,1280,720,0,gradient(c,0,720,'#382041','#633154','#402644'));
  for(let k=-720;k<1280;k+=32) {
    line(c,[k,0,k+720,720],'#fff6a60b',13);
    line(c,[k,720,k+720,0],'#2717322c',13);
  }
  puff(c,19,15,1242,90,22,paper,ink,'#b57559');
  stitch(c,27,22,1226,75,15,'#c79673');
  control(c,ui,'worlds',37,29,169,56,'#91e8f1','‹  Islands',ink,23);
  print(c,'96 MAZES',370,58,48,'#f44635','center',302,ink,5);
  print(c,'6 ISLANDS',642,58,45,gold,'center',220,ink,5);
  const mode=control(c,ui,'challenge',769,29,224,56,ui.challenge?gold:'#a4eebb','');
  print(c,ui.challenge?'STAR STITCH':'CLASSIC',881,mode+18,21);
  print(c,ui.challenge?'Tab for Classic':'Tab for Star Stitch',881,mode+41,15,'#64323d');
  control(c,ui,'daily',1005,32,104,51,'#ffdc84','Daily  D',ink,18);
  control(c,ui,'resume',1121,32,112,51,paper,'Back  Esc',ink,17);
  let focus=ui.atlasIndex;
  for (let i=0;i<96;i++) {
    if(over(ui,28+Math.floor(i/16)*207+(i%4)*44,399+Math.floor(i%16/4)*49,40,42)) focus=i;
  }
  for (let q=0;q<6;q++) patch(c,ui,16+q*207,q,focus);
  const b=sampleBoard(focus);
  const data=best(stitchId(focus,ui.challenge));
  const tag=ui.challenge?'STAR STITCH':b.sprint?'SPRINT':'MAZE';
  const room=ui.challenge?'MAX '+b.tour.length+' STEPS':'PAR '+b.par+'   /   '+b.limit+' STEPS';
  print(c,tag+' '+(focus+1)+'   /   '+b.area+' TILES   /   '+room,24,643,21,paper,'left',615);
  print(c,data?'PB  '+formatted(data.score)+' PTS   /   '+data.stars+' STARS':'Arrows to select    ·    Enter to play',1255,643,19,paper,'right',420);
  let cleared=0, total=0, stars=0;
  for(let n=0;n<96;n++) {
    const save=best(stitchId(n,ui.challenge));
    if (save) { cleared++; total+=save.medals; stars+=save.stars; }
  }
  box(c,0,669,1280,51,0,ink);
  print(c,cleared+' / 96 cleared    ·    '+total+' / 288 medals    ·    '+stars+' / 288 stars',24,693,18,gold,'left',592);
  const rules=ui.challenge?'STITCH  1 → 2 → 3  TO OPEN THE EXIT   /   NO SPARE STEPS':'BARS = GRID SIZE    /    24 FAST MAZES HAVE TIGHTER LIMITS';
  print(c,rules,1254,693,17,paper,'right',632);
}
