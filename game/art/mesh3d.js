// Static terrain and hedges each need one depth-tested draw. Keep a copy in
// the playfield cache so moving a single tile doesn't rebuild the island.
const vertex=`#version 300 es
in vec3 position;
in vec3 color;
uniform vec4 camera;
out vec3 tint;
out vec3 world;
void main(){
  vec2 cs=camera.xy;
  float depth=dot(position.yz,cs);
  float w=1.0-depth/camera.z;
  float v=position.y*cs.y-position.z*cs.x;
  gl_Position=vec4(position.x/640.0,(1.0-camera.w/360.0)*w-v/360.0,-depth/1300.0,w);
  tint=color;
  world=position;
}`;

const fragment=`#version 300 es
precision highp float;
in vec3 tint;
in vec3 world;
out vec4 pixel;
float hash(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
void main(){
  float grain=hash(floor(gl_FragCoord.xy));
  float vein=sin(world.z*.49+sin(world.x*.11)+world.y*.085)*.5+.5;
  float shadow=clamp(1.+world.z*.0013,.55,1.);
  vec3 rgb=tint*shadow*(.967+.066*grain+.047*vein);
  pixel=vec4(rgb,1.);
}`;

let device;
function build() {
  const canvas=document.createElement('canvas');
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true});
  if(!gl) return null;
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return null;
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  for(const [name,offset] of [['position',0],['color',12]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);
  }
  const loc=gl.getUniformLocation(program,'camera');
  return {gl,draw(c,g,verts) {
    if(canvas.width!==c.canvas.width) {
      canvas.width=c.canvas.width;
      canvas.height=c.canvas.height;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform4f(loc,g.cos,g.sin,g.distance,g.centerY);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STREAM_DRAW);
    gl.drawArrays(gl.TRIANGLES,0,verts.length/6);
    c.drawImage(canvas,0,0,1280,720);
  }};
}

// A painter's pass keeps the same projected play area on devices without GL.
function paint(c,g,v) {
  const faces=[];
  for(let k=0;k<v.length;k+=18) {
    faces.push([k,(v[k+1]+v[k+7]+v[k+13])*g.cos+(v[k+2]+v[k+8]+v[k+14])*g.sin]);
  }
  for(const [k] of faces.sort((a,b)=>a[1]-b[1])) {
    c.beginPath();
    for(const n of [k,k+6,k+12])c.lineTo(...g.project(v[n],v[n+1],v[n+2]));
    c.closePath();
    c.lineWidth=.63;
    c.fillStyle=c.strokeStyle='rgb('+v.slice(k+3,k+6).map(f=>Math.round(f*255)).join(',')+')';
    c.fill();
    c.stroke();
  }
}

export function mesh() {
  const data=[];
  function triangle(a,b,d,tint,shade=1,light=true) {
    if(light) {
      const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
      const i=d[0]-a[0],j=d[1]-a[1],k=d[2]-a[2];
      const x=v*k-w*j,y=w*i-u*k,z=u*j-v*i;
      const diffuse=(-.55*x+.17*y+.81*z)/(Math.hypot(x,y,z)||1);
      shade*=.77+.42*Math.max(-.34,diffuse);
    }
    const n=parseInt(tint.slice(1),16),m=shade/255;
    const red=(n>>16)*m,green=((n>>8)&255)*m,blue=(n&255)*m;
    for(const pt of [a,b,d]) data.push(pt[0],pt[1],pt[2],red,green,blue);
  }
  function quad(a,b,d,e,color,scale=1,light=true) {
    triangle(a,b,d,color,scale,light);
    triangle(a,d,e,color,scale,light);
  }
  function join(bottom,top,color,f=1) {
    for(let i=0;i<bottom.length;i++) {
      const j=(i+1)%bottom.length;
      quad(bottom[i],bottom[j],top[j],top[i],color,f);
    }
  }
  function cap(ring,point,tint,f=1) {
    for(let i=0;i<ring.length;i++) triangle(ring[i],ring[(i+1)%ring.length],point,tint,f);
  }
  function draw(c,g) {
    if (device===undefined) device=build();
    if (device && !device.gl.isContextLost()) device.draw(c,g,data);
    else paint(c,g,data);
  }
  return {triangle,quad,join,cap,draw};
}
