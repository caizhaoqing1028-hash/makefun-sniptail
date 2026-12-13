import { box,gradient,line,oval,poly } from './paint.js';
import { glint } from './embroidery.js';
import { biomes } from './skyBiomes.js';

const clouds=new Image();
clouds.src='./art/clouds.jpg';
export function sky(c,b,t) {
  if (clouds.naturalWidth) {
    const drift=Math.sin(t*.054+b.world)*32;
    c.drawImage(clouds,-40+drift,42,1360,635);
    box(c,0,0,1280,720,0,gradient(c,92,505,'#74cbff45','#ffe7ad0d','#c7e9ff33'));
  } else box(c,0,0,1280,720,0,gradient(c,70,500,'#82c9ff','#fff4c8','#95bde8'));
  box(c,0,0,1280,720,0,biomes[b.world][6]);
  if(b.world===4)box(c,0,0,1280,720,0,gradient(c,87,520,'#201849bc','#631ba550','#7ea4ff59'));
  if (b.world===5)box(c,0,0,1280,720,0,gradient(c,87,460,'#ff9e3d89','#fff29727','#fd738245'));
  for(let j=0;j<38;j++) {
    const x=(j*671.2+t*(5+j%4)+180)%1340-30;
    const y=100+(j*141.7+Math.sin(t*.67+j)*12)%495;
    if(b.world===4 || b.world===5)glint(c,x,y,3+Math.sin(t*2+j)*2,'#fffde4');
    if (b.world===3)oval(c,x,y,2.35,2.35,'#ffffffb8');
    if (b.world===1)oval(c,x,y,5,2.5,'#ffb0c8db',null,0,j+t*1.3);
  }
}

function waterfall(c,g,t,x,y,drop,w,tint) {
  const [u,v]=g.project(x,y,0);
  const [ex,ey]=g.project(x,y+42,-drop*2.3);
  const bottom=Math.max(v+97,Math.min(652,ey));
  const height=bottom-v;
  const shift=(ex-u)*.45;
  const points=f=>[u+f*shift,v+height*f];
  const cols=[tint+'ff',tint+'db',tint+'85',tint+'00'];
  const flow=gradient(c,v,height,...cols);
  poly(c,[u-w*.47,v-3,u+w*.47,v-3,u+w*.55+shift,bottom,u-w*.76+shift,bottom],flow);
  poly(c,[u-w*.51,v-1,u-w*.25,v-1,u-w*.24+shift,bottom,u-w*.64+shift,bottom],
    gradient(c,v,height,'#ffffffdb','#d9ffff94','#ffffff00'));
  for(let i=0;i<27;i++) {
    const f=(t*(1.14+.09*(i%4))+.38196*i)%1;
    const offset=w*(.97*((i*7)%16)/16-.47);
    const [ax,ay]=points(f*f),[bx,by]=points(Math.min(1,(f+.18)**2));
    c.save();
    c.globalAlpha=(1-f*f)*.92;
    line(c,[ax+offset,ay,bx+offset+.8*Math.sin(i),by],i%3?'#fffefb':tint,.77+i%3);
    c.restore();
  }
  for(let k=0;k<12;k++) {
    oval(c,u+w*(k-6)/11,v+Math.sin(t*5+k)*1.65,2+w*.063,2.2,'#fffff3d9');
  }
}

export function cascade(c,ui,t) {
  const b=ui.run.board;
  for(const [x,y,drop,w] of ui.water) {
    waterfall(c,ui.geo,t,x,y,drop,w,biomes[b.world][7]);
  }
  const base=ui.geo.scenic?539:576;
  box(c,0,base,1280,72,0,gradient(c,base,64,'#f8ffff00','#e9f8ffa8'));
  for(let j=0;j<18;j++) {
    const x=(j*387+Math.sin(t*.21+j)*23)%1350;
    const y=base+42+Math.cos(t*.54+j*4)*13;
    const mist=c.createRadialGradient(x,y,4,x,y,61);
    mist.addColorStop(0,'#fffdf2b2');
    mist.addColorStop(1,'#e1f9ff00');
    oval(c,x,y,62,62,mist);
  }
}
