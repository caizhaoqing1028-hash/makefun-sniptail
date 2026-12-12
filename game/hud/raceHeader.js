import { ink, gold, paper, box, line, print, stamp, gradient, poly } from '../art/paint.js';
import { control, clock } from './drawButtons.js';
import { exploredPercent } from '../map/fillAsYouExplore.js';
import { left } from '../run/timedAndCountedRun.js';
import { star } from '../art/embroidery.js';

function miniMap(c, run) {
  const { w,h,exit } = run.board;
  const pixel = Math.min(115/w, 55/h);
  const x = 959, y = 47;
  box(c,x-61,y-31,122,62,9,'#433350',ink,2);
  function plot(i, color, inset = .32) {
    const u = x + (i%w - w*.5)*pixel;
    const v = y + (Math.floor(i/w)-h*.5)*pixel;
    c.fillStyle = color;
    c.fillRect(u+inset,v+inset,pixel-inset*2,pixel-inset*2);
  }
  for (const cell of run.seen) plot(cell, '#8adfba');
  for (const cell of run.visited) plot(cell, '#fff8cc', 0);
  plot(exit, gold, -1.5);
  plot(run.cell, '#ff543e', -1.7);
}

export function logo(c, x, y, scale = 1) {
  stamp(c,x,y,scale,-.046,() => {
    c.transform(1,0,-.12,1,0,0);
    for (const [word,dx,tint,w] of [['SNIP',-51,'#ff573c',106],['TAIL',50,'#ffbd1e',98]]) {
      print(c,word,dx,4,46,ink,'center',w,ink,9);
      print(c,word,dx,0,46,tint,'center',w,ink,8);
      print(c,word,dx,0,46,tint,'center',w,paper,2.4);
    }
  });
}

export function header(c, ui) {
  const r = ui.run, b = r.board;
  box(c,-4,-16,1288,109,20,gradient(c,0,94,'#fffde7','#ffefc9'),ink,4);
  line(c,[8,88,1272,88],'#d69a65',2);
  c.setLineDash([6,5]);
  line(c,[10,83,1270,83],'#b975566c',1.6);
  c.setLineDash([]);
  logo(c,126,33,1.01);
  print(c,'Spend your tail to cut walls!',126,69,16,ink,'center',237);
  const yy = control(c,ui,'atlas',259,11,197,61,'#ffe086','');
  print(c,b.daily ? 'DAILY  /  ' + b.id : 'MAZE ' + (b.index+1) + ' / 96   ▾',357,yy+16,15,'#7d3843','center',177);
  print(c,b.name,357,yy+40,24,ink,'center',182);
  const stats = [
    [535,'TIME',clock(r.elapsed),'REACH THE EXIT',ink],
    [671,'STEPS',r.steps + ' / ' + b.limit, left(r) + ' LEFT',left(r) <= 10 ? '#cf273c' : ink],
    [817,'WRONG TURNS',r.errors, r.penalty || r.torn ?
      [r.penalty ? '−' + r.penalty + ' STEPS' : '',r.torn ? '−' + r.torn + ' YARN':''].filter(Boolean).join('  '):'NO LOSS', '#b1263b']
  ];
  for (const [x,label,n,sub,color] of stats) {
    print(c,label,x,17,14,'#87534f');
    print(c,n,x,43,30,color,'center',133);
    print(c,sub,x,69,13,color,'center',132);
    line(c,[x+69,16,x+69,68],'#dfba8e',1.5);
  }
  miniMap(c,r);
  print(c,'MAP',1065,17,15,'#87534f');
  print(c,exploredPercent(r)+'%',1065,43,29,ink);
  for (let i=0; i<3; i++) star(c,1043+i*22,68,9,i < r.stars ? gold : '#dec996',i < r.stars ? '#9b472d':'#996f5f');
  const y1 = control(c,ui,'pause',1118,18,45,46,'#fcaa62','');
  for (let i=0;i<2;i++) box(c,1131+i*12,y1+12,7,22,2,ink);
  const y2 = control(c,ui,'sound',1170,18,45,46,'#b3e3c1','');
  poly(c,[1179,y2+20,1185,y2+20,1193,y2+12,1193,y2+34,1185,y2+27,1179,y2+27],ink);
  if (ui.mute) {
    line(c,[1198,y2+19,1206,y2+27],ink,2.5);
    line(c,[1206,y2+19,1198,y2+27],ink,2.5);
  } else {
    for (const rad of [7,12]) {
      c.beginPath();
      c.arc(1191,y2+23,rad,-.79,.79);
      c.strokeStyle = ink;
      c.lineWidth = 2.4;
      c.stroke();
    }
  }
  control(c,ui,'guide',1222,18,45,46,'#fff7dc','?',ink,26);
}
