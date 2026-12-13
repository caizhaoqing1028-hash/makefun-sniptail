// Ground points are in world space. The same pinhole camera feeds the
// depth buffer, the label positions and the inverse mouse ray.
export function geometry(board, scenic=false) {
  const { w,h,mask }=board;
  const elevation=(scenic?37:58)*Math.PI/180;
  const sin=Math.sin(elevation), cos=Math.cos(elevation);
  const distance=scenic?2000:2160;
  const width=scenic?906:1066;
  const centerY=scenic?294:312;
  const depth=(scenic?428:410+Math.min(h-6,5)*10);
  const dx=width/w, dy=depth/h;
  const size=Math.min(dx,dy*sin);
  const x=-width/2,y=-depth/2;
  const grid=(col,row,z=0)=>[x+col*dx,y+row*dy,z];
  const world=i=>grid(i%w+.5,Math.floor(i/w)+.5);
  const project=(X,Y,Z=0)=>{
    const k=distance/(distance-Y*cos-Z*sin);
    return [640+X*k,centerY+(Y*sin-Z*cos)*k];
  };
  const point=i=>project(...world(i));
  const hit=(u,v)=>{
    const sy=v-centerY;
    const Y=sy*distance/(distance*sin+sy*cos);
    const X=(u-640)*(1-Y*cos/distance);
    const col=Math.floor((X-x)/dx), row=Math.floor((Y-y)/dy);
    if(col<0 || col>=w || row<0 || row>=h) return -1;
    const i=col+row*w;
    return mask[i]?i:-1;
  };
  const thickness=Math.min(dx,dy)*.272;
  const wallHeight=Math.min(dx,dy)*(scenic?.32:.23);
  return {x,y,dx,dy,width,depth,size,world,grid,project,point,hit,
    sin,cos,distance,centerY,thickness,wallHeight,scenic};
}
