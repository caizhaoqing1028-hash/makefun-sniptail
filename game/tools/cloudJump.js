export function cloud(r) {
  const b=r.board, x=r.cell%b.w;
  const result=[];
  for(const dx of [-1,1]) for(const dy of [-1,1]){
    const n=r.cell+dx+b.w*dy;
    if(x+dx>=0&&x+dx<b.w&&b.mask[n])result.push(n);
  }
  return result;
}
