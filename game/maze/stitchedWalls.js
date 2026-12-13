import { line,box,stamp } from '../art/paint.js';
import { button,daisy,tuft } from '../art/embroidery.js';
import { mesh } from '../art/mesh3d.js';
import { stream } from './seededPassages.js';
import { edgeId } from './walkableRoutes.js';

export function drawWalls(c,b,g,p) {
  const m=mesh(),joints=new Map(),edges=[];
  const w=g.thickness,h=g.wallHeight,rand=stream(b.seed^4081);
  function post(col,row,vertical,gilt) {
    const a=g.grid(col,row),d=g.grid(col+Number(!vertical),row+Number(vertical));
    for (const v of [a,d]) {
      const key=v[0]+'|'+v[1];
      const joint=joints.get(key)??{v,n:0};
      joint.n++;
      joints.set(key,joint);
    }
    const band=(z,r)=>{
      const x=a[0],y=a[1],u=d[0],v=d[1];
      const bevel=r*.56;
      return [[x-r+bevel,y-r,z],[u+r-bevel,y-r,z],[u+r,y-r+bevel,z],[u+r,v+r-bevel,z],
        [u+r-bevel,v+r,z],[x-r+bevel,v+r,z],[x-r,v+r-bevel,z],[x-r,y-r+bevel,z]];
    };
    const foot=band(.1,w*.56),base=band(h*.2,w*.55),side=band(h*.76,w*.55);
    const rim=band(h*.96,w*.46),top=band(h,w*.38);
    m.join(foot,base,p.deep);
    m.join(base,side,p.side);
    m.join(side,rim,p.face);
    m.join(rim,top,p.light);
    m.cap(top,[(a[0]+d[0])/2,(a[1]+d[1])/2,h+.25],p.face,.98);
    const A=g.project(...a),B=g.project(...d);
    const shadow=[A[0]+w*.26,A[1]+w*.46,B[0]+w*.26,B[1]+w*.46];
    line(c,shadow,'#28204724',w*1.65);
    line(c,shadow,'#30234433',w*1.18);
    edges.push([g.project(a[0],a[1],h),g.project(d[0],d[1],h),vertical,gilt]);
  }
  for (let i=0;i<b.mask.length;i++) {
    if(!b.mask[i]) continue;
    const col=i%b.w,row=Math.floor(i/b.w);
    if(!col||!b.mask[i-1])post(col,row,true);
    if(!row||!b.mask[i-b.w])post(col,row,false);
    if(!(b.links[i]&1))post(col+1,row,true,b.gold.has(edgeId(i,i+1)));
    if(!(b.links[i]&2))post(col,row+1,false,b.gold.has(edgeId(i,i+b.w)));
  }
  m.draw(c,g);
  for (const [a,d,vertical,gilt] of edges) {
    c.setLineDash([w*.23,w*.32]);
    line(c,[...a,...d],p.trim+'bc',w*.15);
    line(c,[a[0],a[1]-1,d[0],d[1]-1],'#fffee5eb',w*.115);
    c.setLineDash([]);
    if(gilt)stamp(c,(a[0]+d[0])/2,(a[1]+d[1])/2,w/18,vertical?0:Math.PI/2,()=>{
      box(c,-11,-8,22,16,3,'#ffab23','#814121',2.4);
      line(c,[-9,-4,9,-4],'#fff8a3',3);
      line(c,[-9,3,9,3],'#bd5b24',2);
    });
  }
  for(const {v,n} of joints.values()) {
    const [x,y]=g.project(v[0],v[1],h);
    const f=rand();
    if (n===1)button(c,x,y,w*.44,p.light,p.low);
    else if(f<.19 || n>=3) {
      tuft(c,x,y,w*.67,rand()*6,p);
      if(f<.27)daisy(c,x+.18*w,y-.18*w,.59*w,rand()<.53?'#fff9db':p.flower,f*8);
    }
  }
}
