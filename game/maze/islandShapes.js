// The gaps between pieces of land open onto the sky below.
// Keep a landing at opposite corners and vary the paths between them.
const outlines=['Bow','Lagoon','Switchback','Ridgeline','Twin pools','Crown','Narrows','Tides'];

export function cutIsland(b) {
  const {w,h,world,stage,seed}=b;
  const slot=(world+stage*3+Math.floor(stage/8))%8;
  const shape=b.daily ? seed%8 : b.index===179 ? 5 : world===4 && slot===4 ? 6 :
    world===4 && slot===6 ? 4 : slot;
  b.shape=outlines[shape];
  b.mask=new Uint8Array(w*h);
  b.area=0;
  const mid=Math.floor(w/2), edge=Math.max(2,Math.floor(h*.37));
  const rim=Math.max(2,Math.ceil(h*.26));
  for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
    const u=w-1-x,v=h-1-y, f=Math.abs(x-mid), end=Math.min(y,v);
    const left=Math.abs(x-Math.round(w*.29)), right=Math.abs(u-Math.round(w*.29));
    let land=x+y>=edge && u+v>=edge;
    if (shape===0) {
      land=x+y>=edge && u+v>=edge && end+Math.floor(f*.65)>=edge;
    } else if (shape===1) {
      land &&= end<rim || f>Math.floor(w*.135);
    } else if (shape===2) {
      const radius=Math.floor(w/16);
      land &&= (left>radius || y>=Math.ceil(h*.55)) && (right>radius || v>=Math.ceil(h*.55));
    } else if (shape===3) {
      land=x+2*y>=Math.floor(w*.49) && u+2*v>=Math.floor(w*.49);
    } else if (shape===4) {
      land &&= end<rim || Math.min(left,right)>Math.max(1,Math.floor(w/14));
    } else if (shape===5) {
      land=y>=Math.max(0,Math.min(f,x,u)-1) &&
        !(v===0 && u<edge);
    } else if (shape===6) {
      land &&= (left!==0 || y>=h-2) && (right!==0 || v>=h-2);
    } else {
      land &&= (y>=edge || u<2 || (x+seed)%5>1) && (v>=edge || x<2 || (u+seed)%5>1);
    }
    if ((x<2 && v<2) || (u<2 && y<2)) land=true;
    if (land) { b.mask[y*w+x]=1; b.area++; }
  }
}
