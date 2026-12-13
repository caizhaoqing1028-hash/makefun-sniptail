import { stream } from '../maze/seededPassages.js';
import { mesh } from './mesh3d.js';
import { ring,biomes,grove,grassyRim,pebble } from './skyBiomes.js';

function shore(b,i) {
  return [i%b.w===0 || !b.mask[i-1], !b.mask[i-b.w],
    i%b.w===b.w-1 || !b.mask[i+1], !b.mask[i+b.w]];
}

// Faceted buttresses follow every exposed cell edge. Narrow toward the
// center at low elevation and taper to individual stone spurs beneath it.
function cliffs(m,b,g,rand,water) {
  const [cap,grass,rock,ore]=biomes[b.world];
  const rim=[],front=[];
  const r=Math.min(g.dx,g.dy);
  for(let i=0;i<b.mask.length;i++) {
    if (!b.mask[i]) continue;
    const [x,y]=g.world(i);
    const [west,north,east,south]=shore(b,i);
    const sx=g.dx/2,sy=g.dy/2;
    const shoreSize=()=>r*(.18+rand()*.11);
    const x0=x-sx-(west?shoreSize():.32), x1=x+sx+(east?shoreSize():.32);
    const y0=y-sy-(north?shoreSize():.32), y1=y+sy+(south?shoreSize():.32);
    const land=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
    const top=land.map(([u,v])=>[u,v,-.5]);
    m.cap(top,[x,y,0],cap,.96);
    if (!west&&!east&&!north&&!south) continue;
    const spread=rand();
    const k=1-Math.abs(x)/g.width*1.7;
    const drop=(g.scenic?224:180)*(.33+.56*k+spread*.24);
    const strata=[
      [-6,1,1,grass],[-16,1,1,grass],[-23,.995,.99,'#5c4745'],
      [-drop*.36,.99,.98,rock],[-drop*.59,.97,.97,rock],
      [-drop*.8,.89,.92,rock],[-drop,.71,.72,rock]
    ];
    let last=top;
    for (const [z,fx,fy,stone] of strata) {
      const level=land.map(([u,v])=>[u*fx,v*fy,z]);
      m.join(level,last,stone);
      last=level;
    }
    const small=()=>.87+rand()*.26;
    for(const [side,edge] of [[0,north],[1,east],[2,south],[3,west]]) {
      if(!edge)continue;
      const a=top[side],d=top[(side+1)%4];
      const narrow=side===1?i%b.w<b.w-2 && b.mask[i+2]:side===3?i%b.w>1 && b.mask[i-2]:false;
      const count=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/(narrow?16:29));
      for(let j=0;j<count;j++) {
        const f=(j+.5)/count;
        const cx=a[0]+(d[0]-a[0])*f,cy=a[1]+(d[1]-a[1])*f;
        const radius=narrow?4+rand()*2:12+rand()*12;
        const angle=rand()*Math.PI;
        const slab=(z,s,xmul=1,ymul=1)=>ring(cx*xmul,cy*ymul,z,radius*s,radius*s*.85,6,angle+rand()*.62);
        const up=slab(-4,.82),lip=slab(-9-rand()*9,1.03),mid=slab(-23,1.07);
        const shelf=slab(-drop*(.34+rand()*.15),1.16,.99,1);
        const ledge=slab(-drop*.59,1+rand()*.41,.975,.997);
        const length=drop*(.87+rand()*.29);
        const low=slab(-length,.78+rand()*.5,.87,.89);
        const end=slab(-length*(1.03+rand()*.1),.56,.85,.87);
        m.cap(up,[cx,cy,rand()*2],cap,small());
        m.join(lip,up,grass,small());
        m.join(mid,lip,rock,.76);
        m.join(shelf,mid,rand()<.14?ore:rock,small());
        m.join(ledge,shelf,rock,small()*.89);
        m.join(low,ledge,rock,small()*.92);
        m.join(end,low,rock,.76);
        m.cap(end,[cx*.85,cy*.87,-length*1.14],rock,.64);
        if(!narrow && rand()<.76) grassyRim(m,cx,cy,rand,b,5+rand()*7);
        if(!narrow && side===2){
          if(rand()<.65)pebble(m,cx*.98,cy+radius*.58,-drop*.42,8+rand()*15,9+rand()*9,rock,rand);
          if(rand()<.38)pebble(m,cx*.97,cy+radius*.58,-drop*.48,8+rand()*9,10,rand()<.5?grass:ore,rand);
          if(rand()<.46) {
            const reach=drop*(.23+rand()*.51);
            for(let n=0;n<3;n++) {
              const u=cx+n*4-6, v=cy+radius*.9;
              const tip=[u-3+rand()*9,v+2,-reach*(.75+rand()*.45)];
              m.triangle([u-3,v,-4],[u+4,v,-4],tip,grass,.72+rand()*.51,false);
              if(n===0)pebble(m,u,v,-7,9,6,cap,rand);
            }
          }
        }
      }
    }
    if(north && i!==b.exit)rim.push([x,y0-4]);
    if(south && y>g.depth*.16 && !b.mask[i+b.w*2] && !b.mask[i+b.w*3])front.push([x,y1+7,drop]);
  }
  for(const section of [-.42,-.2,.06,.32]) {
    const spot=rim.filter(([x,y])=>Math.abs(x-section*g.width)<g.width*.102 && y<-g.depth*.14)
      .sort((a,b)=>a[1]-b[1])[0];
    if(!spot)continue;
    const [x,y]=spot;
    const [,,rock]=biomes[b.world];
    const h=Math.max(17,Math.min(74,(g.project(x,y)[1]-104)/(g.scenic?1.13:.84)));
    pebble(m,x,y-6,-10,32,25,rock,rand);
    pebble(m,x,y-4,-1,31,13,grass,rand);
    grove(m,b.world,rand,x,y-6,4,h);
    if(h>45)grove(m,b.world,rand,x+16,y-6,1,h*.56);
  }
  for (const f of [-.32,.015,.33]) {
    const spot=front.filter(([x])=>Math.abs(x/g.width-f)<.15).sort((a,b)=>b[1]-a[1])[0];
    if(spot) water.push([...spot,15+rand()*16]);
  }
}

function crag(m,b,x,y,z,r,rand) {
  const [cap,grass,rock,ore]=biomes[b.world];
  const lip=ring(x,y,z,r,r*.73,9);
  const bevel=ring(x,y,z-r*.2,r*1.04,r*.8,9);
  const mid=ring(x+r*.05,y,z-r*.78,r*.72,r*.58,9,.2);
  m.cap(lip,[x,y,z+r*.14],cap);
  m.join(bevel,lip,grass);
  m.join(mid,bevel,rock);
  m.cap(mid,[x+r*.13,y,z-r*1.7],rock,.76);
  for(let n=0;n<5;n++)pebble(m,x+(rand()-.5)*r*1.4,y+r*.44,z-r*.49,r*.25,r*.45,n%3?rock:ore,rand);
  if(r>20)grove(m,b.world,rand,x,y,z+r*.1,1.17*r);
}

export function floatingIsland(c,b,g) {
  const rand=stream(b.seed^71821);
  const m=mesh(),water=[];
  cliffs(m,b,g,rand,water);
  for (const sign of [-1,1]) {
    const x=sign*(g.scenic?578:612);
    crag(m,b,x,-125+sign*43,-35,sign===1?(g.scenic?59:37):(g.scenic?44:29),rand);
    crag(m,b,sign*(g.scenic?622:591),78-sign*38,-131,14+rand()*9,rand);
    for(let i=0;i<12;i++) {
      const d=rand()*8+3;
      pebble(m,sign*(g.width*.49+16+rand()*100),rand()*400-190,-65-rand()*200,d,d*1.3,biomes[b.world][2],rand);
    }
  }
  m.draw(c,g);
  return water;
}
