import { line,poly,circle,gradient } from '../art/paint.js';
import { stream } from '../maze/seededPassages.js';

export function drawCloth(c,run,g,p) {
  const b=run.board;
  const rand=stream(b.seed^177);
  const terrain=gradient(c,105,425,p.cloud,p.dusk);
  const lit=gradient(c,105,425,'#fffbd2',p.sun);
  for (let i=0;i<b.mask.length;i++) {
    if(!b.mask[i])continue;
    const [x,y]=g.world(i), [cx,cy]=g.point(i);
    const dx=g.dx/2+.33,dy=g.dy/2+.33;
    const quad=[...g.project(x-dx,y-dy),...g.project(x+dx,y-dy),...g.project(x+dx,y+dy),...g.project(x-dx,y+dy)];
    const seen=run.seen.has(i), visited=run.visited.has(i);
    const light=(i%b.w+Math.floor(i/b.w))%2;
    poly(c,quad,visited?'#fff9da':seen?lit:terrain);
    if(light)poly(c,quad,'#3625490a');
    for(let k=0;k<10;k++){
      const [u,v]=g.project(x+(rand()*2-1)*dx,y+(rand()*2-1)*dy);
      line(c,[u-2.4,v,u+1.6,v-1.1],k%2?'#fffde54c':'#68473010',1.45);
    }
    if (!visited)circle(c,cx,cy,1.87,seen?'#bf7d465e':p.trim+'4a');
    if(b.ice.has(i)) {
      poly(c,quad,'#67d4ffe5');
      const vert=b.links[i]===10;
      for(const k of [-7,1]) {
        line(c,vert?[cx-4,cy+k,cx,cy+k+4,cx+4,cy+k]:[cx+k,cy-4,cx+k+4,cy,cx+k,cy+4],'white',2);
      }
    }
    c.setLineDash([3.4,4]);
    poly(c,quad,null,'#60324823',1.15);
    c.setLineDash([]);
  }
}
