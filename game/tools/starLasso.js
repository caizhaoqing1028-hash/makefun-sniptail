export function lasso(r) {
  const b=r.board;
  return [...b.stars].filter(n=>!r.collected.has(n)&&(!b.stitch||r.goal===n)&&
    Math.abs(n%b.w-r.cell%b.w)+Math.abs(Math.floor(n/b.w)-Math.floor(r.cell/b.w))<=4);
}
