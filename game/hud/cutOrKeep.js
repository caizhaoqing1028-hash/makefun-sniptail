import { ink, paper, box, line, print, gradient } from '../art/paint.js';
import { spool, scissors, wings } from '../art/sewingKit.js';
import { value, capacity } from '../tail/growOrSpendYarn.js';
import { reelOffer } from '../tools/reelBackToFork.js';
import { carried,points } from '../run/timedAndCountedRun.js';
import { quote,routes } from '../tools/yarnRoutes.js';
import { control, formatted } from './drawButtons.js';

export function chosen(ui, type) {
  const focus = ui.run.options[ui.focus];
  if (!type || focus?.type === type) return focus;
  return ui.run.options.find(c => c.type === type);
}

import { circle,oval,poly,stamp } from '../art/paint.js';
import { button,star } from '../art/embroidery.js';

export function icon(c,n,x,y) {
  const blue='#4fc6ed',red='#f45c41',gold='#ffbc21';
  stamp(c,x,y,.81,0,()=>{
    if(n===0)scissors(c,0,0,1.05);
    if(n===1)wings(c,0,1,1.05);
    if(n===2){
      circle(c,0,0,13,blue,ink,2);
      circle(c,0,0,6,paper,ink,2);
      line(c,[8,9,15,10,19,4],ink,3);
    }
    if(n===3){
      for(const k of [-1,1])oval(c,k*7,0,10,8,red,ink,2,k*.45);
      line(c,[-13,-3,-6,4,6,-5,12,2],paper,3);
    }
    if(n===4)spool(c,0,0,.88);
    if(n===5){
      poly(c,[-15,12,6,-11,13,-13,10,-5],paper,ink,2);
      line(c,[6,-8,13,-4,16,9,8,11],red,3);
    }
    if(n===6)button(c,0,-1,14,'#ec81c3',ink);
    if(n===7){
      for(const k of [-1,1,0])circle(c,k*9,k?3:-3,9,paper,ink,2);
      oval(c,0,3,15,6,paper);
      line(c,[-12,7,12,7],blue,3);
    }
    if(n===8){
      box(c,-13,-12,26,24,5,'#74dbae',ink,2);
      line(c,[-7,0,7,0],ink,4);line(c,[0,-7,0,7],ink,4);
    }
    if(n===9){
      circle(c,0,0,14,paper,ink,2);
      poly(c,[-9,10,-4,-4,9,-10,4,4],red,ink,2);
    }
    if(n===10){
      for(const k of [-1,0,1])poly(c,[k*10-6,-9,k*10+4,0,k*10-6,9],blue,ink,2.3);
    }
    if(n===11){oval(c,0,3,19,7,null,ink,2,.37);star(c,0,-1,14,gold,ink)}
  });
}

function belt(c,ui) {
  const r=ui.run,n=r.thread.length;
  if(ui.toolsAt!==r.options || ui.aimSlot!==ui.focus) {
    ui.toolsAt=r.options;
    ui.aimSlot=ui.focus;
    ui.tools=[chosen(ui,'snip'),chosen(ui,'leap'),reelOffer(r),...routes.map((_,i)=>quote(r,i))];
  }
  const labels=['Snip','Leap','Reel',...routes.map(v=>v[0])];
  for(const [i,move] of ui.tools.entries()){
    const key=i<3?['snip','leap','reel'][i]:'yarn'+(i-3);
    const x=207+i*89;
    const active=ui.toolHover?ui.toolHover===key:i<2&&move&&move===chosen(ui)&&move.ready;
    const price=move?.cost??[6,10][i];
    const available=move?.ready&&r.state==='playing';
    const y=control(c,ui,key,x,610,83,64,active?'#c4f26c':available?'#aff0d9':'#efdfc6','',ink,14,11);
    const charges=available?Math.floor(n/price):0;
    print(c,i+1,x+12,y+12,13,ink);
    print(c,'×'+charges,x+69,y+12,14,available?'#00564d':'#905367');
    icon(c,i,x+40,y+18);
    print(c,labels[i],x+41,y+40,16,ink,'center',79);
    print(c,price?'−'+price+' yarn':'Fork',x+41,y+55,12,available?'#00564d':'#884758');
  }
}

export function hem(c,ui) {
  const r=ui.run,n=r.thread.length;
  box(c,-4,601,1288,130,18,gradient(c,605,80,'#fffce9','#ffe4a7'),ink,4);
  print(c,'TAIL  '+n+'/'+capacity,14,619,19,ink,'left',113);
  print(c,'+'+formatted(value*n),196,620,15,'#932332','right',67);
  box(c,12,634,185,14,6,'#734651',ink,2);
  belt(c,ui);
  const move=ui.toolHover?.startsWith('yarn')?ui.tools[3+Number(ui.toolHover.slice(4))]:
    ui.toolHover==='reel'?reelOffer(r):chosen(ui,ui.toolHover);
  for(let i=0;i<capacity;i++)box(c,15+i*7.5,636,6,10,2,i>=n?'#c9a787':move?.ready&&i<move.cost?'#fed333':'#ff5439');
  print(c,'SCORE  '+formatted(r.state==='won'?points(r):carried(r)),104,664,18,ink,'center',182);
  box(c,0,683,1280,37,0,ink);
  print(c,'180 MAZES   ·   6 SKY ISLANDS   ·   12 YARN TOOLS   ·   18 HAZARDS   ·   12 MOTHS   ·   540 STARS   ·   DAILY   ·   GHOST',640,702,20,'#ffdf79','center',1248);
}
