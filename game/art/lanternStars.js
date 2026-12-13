import { circle, oval, stamp, print, paper, line, gold } from './paint.js';
import { star, glint } from './embroidery.js';
import { treasure } from './sewingKit.js';

function glow(c,x,y,r,tint) {
  const light=c.createRadialGradient(x,y,1,x,y,r);
  for (const [at,color] of tint) light.addColorStop(at,color);
  circle(c,x,y,r,light);
}

const aura=[[0,'#fff9a9eb'],[.32,'#ffdb5eaf'],[.65,'#ffc64a51'],[1,'#ffcf3b00']];
const shimmer=[[0,'#fffce0ed'],[.5,'#ffdb65a0'],[1,'#ffdd5600']];

// In Velvet Dusk each collected light expands Pip's permanent survey radius.
// The gate and uncollected lanterns cast their own pools of light.
export function dusk(c,ui,x,y,t) {
  const r=ui.run,g=ui.geo;
  if(r.board.world!==4) return;
  const layer=ui.shade??=document.createElement('canvas');
  if(layer.width!==1280){layer.width=1280;layer.height=720}
  const d=layer.getContext('2d');
  d.clearRect(0,0,1280,720);
  d.fillStyle='#151442a4';
  d.fillRect(0,0,1280,720);
  d.globalCompositeOperation='destination-out';
  const lamp=(u,v,rad)=>{
    const light=d.createRadialGradient(u,v,rad*.46,u,v,rad);
    light.addColorStop(0,'#ffffffff');
    light.addColorStop(1,'#ffffff00');
    circle(d,u,v,rad,light);
  };
  lamp(x,y,g.size*(3.4+1.5*r.stars));
  lamp(...g.point(r.board.exit),g.size*1.93);
  for (const i of r.board.stars) if(!r.collected.has(i)){
    lamp(...g.point(i),g.size*(2.27+.13*Math.sin(t*2+i)));
  }
  d.globalCompositeOperation='source-over';
  c.drawImage(layer,0,0);
}

export function floatingStars(c,run,g,t) {
  const b=run.board;
  for(const cell of b.stars) {
    if(run.collected.has(cell)) continue;
    const lit=!b.stitch || run.goal===cell;
    const [x,y]=g.point(cell);
    const phase=t*3.06+cell*1.72, bob=.5+.5*Math.sin(phase);
    const s=Math.max(.61,g.size/64);
    const z=(lit?5+10*bob:3+4*bob)*s;
    const h=y-z;
    if (lit) {
      c.save();
      c.globalCompositeOperation='screen';
      glow(c,x,h,g.size*(1.04+.17*bob),aura);
      c.translate(x,y+g.size*.15);
      c.scale(1,.48);
      glow(c,0,0,g.size*(.52+.11*bob),shimmer);
      c.restore();
    }
    c.save();
    c.globalAlpha=.39-.2*bob;
    oval(c,x+2*s,y+g.size*.21,(17-4*bob)*s,(5-1.4*bob)*s,'#924625');
    c.restore();
    if (b.stitch) {
      stamp(c,x,h,s,Math.sin(phase)*.08,()=>{
        const r=lit?21:17;
        star(c,0,2,r,lit?'#e38418':'#8d7ea2',lit?'#733629':'#5c4977');
        star(c,0,-1,r-2,lit?'#ffcb38':'#e1daeb',lit?'#fffbb6':paper);
        print(c,b.order.indexOf(cell)+1,0,-1,17,'#382237','center',26,paper,1.5);
      });
    } else treasure(c,x,h,s,t+cell);
    if (!lit) continue;
    for(let j=0;j<3;j++) {
      const p=(t*.74+j/3+cell*.217)%1;
      const x1=x+(j%2?-1:1)*(21+4*Math.sin(p*5+j))*s;
      const y1=h+(14-p*38)*s;
      const radius=Math.sin(p*Math.PI)*(j===1?6.3:4.7)*s;
      glint(c,x1,y1,radius*1.35,'#ed942294');
      glint(c,x1,y1,radius,'#fffdeb');
    }
  }
}

// Keep the pickup visible even if the player has already turned the corner.
export function collectedLight(c,ui,now) {
  if (ui.screen!=='play' && ui.screen!=='landing') return;
  for (const e of ui.effects) {
    if (e.kind!=='star') continue;
    const phase=(now-e.at)/620;
    if (phase<0 || phase>1) continue;
    const [x,y]=ui.geo.point(e.cell);
    const target=1043+22*e.slot;
    const at=f=>[x+(target-x)*f,y+(68-y)*f-79*Math.sin(Math.PI*f)];
    const f=phase*phase*(3-2*phase);
    c.save();
    c.globalAlpha=1-phase;
    glow(c,x,y,ui.geo.size*(1+phase),aura);
    c.restore();
    const pts=[];
    for(let j=0;j<=10;j++)pts.push(...at(Math.max(0,f-.009*(10-j))));
    line(c,pts,'#ffbd34c9',4.3);
    line(c,pts,'#ffffee',1.8);
    const [u,v]=at(f);
    glow(c,u,v,26,shimmer);
    star(c,u,v,13-4*f,gold,'#a96624');
  }
}
