// Sunlit cap, turf, rock, mineral, leaves, highlight, sky wash, falls.
export const biomes=[
  ['#c0e965','#7cb83d','#947867','#c7aa80','#388950','#88c644','#ffedb316','#6fe8ff'],
  ['#c4e977','#78ac5b','#97777d','#fab294','#e05b81','#ffabb5','#ff9fa936','#9eefff'],
  ['#ffdc68','#d98c36','#bb5f3b','#ffc157','#cf5732','#f8a538','#ffba5759','#ffe285'],
  ['#eafffc','#7bcce7','#4876a6','#a8e9ff','#197278','#72cabb','#57c9ff42','#cefeff'],
  ['#90edde','#319494','#5d4788','#b77cf8','#7353cf','#87f1f2','#6349be8a','#a579ff'],
  ['#ffd85c','#c47f28','#86424b','#ffb95f','#b82d44','#ff6e42','#ff955948','#ffd878']
];

export function ring(x,y,z,rx,ry,n=8,turn=0) {
  return Array.from({length:n},(_,i)=>{
    const a=turn+i*Math.PI*2/n;
    return [x+rx*Math.cos(a),y+ry*Math.sin(a),z];
  });
}

export function pebble(m,x,y,z,r,h,tint,rand) {
  const angle=rand()*1.3;
  const base=ring(x,y,z-h*.42,r*.63,r*.58,6,angle);
  const belt=ring(x,y,z,r,r*.77,6,angle+.24);
  const crown=ring(x+r*.11,y,z+h*.65,r*.57,r*.43,6,angle);
  m.join(base,belt,tint,.84);
  m.join(belt,crown,tint,1.05);
  m.cap(crown,[x,y,z+h*.77],tint,1.14);
}

function shard(m,x,y,z,r,h,tint,angle) {
  const base=ring(x,y,z,r,r*.85,5,angle);
  const up=ring(x+h*.14,y,z+h*.7,r*.8,r*.78,5,angle);
  m.join(base,up,tint);
  m.cap(up,[x+h*.19,y,z+h],tint,1.24);
}

export function grove(m,world,rand,x,y,z,h) {
  const [,grass,,,leaf,tip]=biomes[world];
  const log=(a,b,scale)=>{
    const u=ring(...a,h*scale,h*scale,6);
    const v=ring(...b,h*scale*.56,h*scale*.56,6);
    m.join(u,v,'#754531');
    m.cap(v,b,'#975131');
  };
  if(world===4 || world===2) {
    for(let k=-1;k<=1;k++) {
      const color=k ? world===2?'#f08728':'#9473fc':world===2?'#ffcf49':'#81ffef';
      shard(m,x+k*h*.2,y+k*h*.075,z,h*.16,h*(k? .5+rand()*.32:1),color,rand());
    }
    return;
  }
  log([x,y,z],[x+h*.05,y,z+h*.66],.085);
  if(world===3) {
    for(let j=0;j<3;j++) {
      const r=(.35-.059*j)*h;
      const bz=z+h*(.2+j*.235);
      m.cap(ring(x,y,bz,r,r,8),[x,y,bz+h*.43],j===0?leaf:tip);
      m.cap(ring(x,y,bz+.09*h,r*.87,r*.87,8),[x,y,bz+h*.46],'#e9ffff');
    }
    return;
  }
  for(let j=0;j<6;j++) {
    const a=j*2.4, d=h*(j===5?0:.34);
    const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d*.72;
    const height=z+h*(j===5?.98:.65+rand()*.23);
    log([x,y,z+h*.32],[u,v,height],.046);
    const size=h*(.25+rand()*.16);
    pebble(m,u,v,height,size,size*(world===0?.77:1.08),j%3?tip:leaf,rand);
    if (world===5)pebble(m,u+size*.55,v+.37*size,height+size*.27,size*.23,size*.29,'#ffcc4e',rand);
  }
  for (let k=0;k<3;k++)pebble(m,x+(rand()-.5)*h*.45,y+rand()*9,z+2,5,6,grass,rand);
}

export function grassyRim(m,x,y,rand,b,scale) {
  const [cap,grass,rock,,,tip]=biomes[b.world];
  pebble(m,x,y,0,scale,scale*.6,rand()<.45?grass:rock,rand);
  for(let i=0;i<6;i++) {
    const h=scale*(.45+rand()*.82);
    const u=x+(rand()-.5)*scale*1.7, v=y+rand()*scale*.6;
    m.triangle([u-2,v,1],[u+2,v,1],[u+rand()*6-3,v-rand()*3,h],i%2?grass:cap,1.1,false);
    if(i===1 && rand()<.58) {
      const color=b.world===0?'#fff3ca':b.world===4?'#65ffff':tip;
      m.cap(ring(u,v,h,2.8,2.8,5),[u,v,h+3],color,1.22);
    }
  }
}
