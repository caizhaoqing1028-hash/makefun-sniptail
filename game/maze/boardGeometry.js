export function geometry(board) {
  const { w, h } = board;
  const x = 34, y = 119, width = 1212, height = 463;
  const dx = width / w, dy = height / h;
  const size = Math.min(dx, dy);
  const point = i => [x + (i % w + .5) * dx, y + (Math.floor(i / w) + .5) * dy];
  const hit = (u, v) => {
    const col = Math.floor((u - x) / dx), row = Math.floor((v - y) / dy);
    return col < 0 || row < 0 || col >= w || row >= h ? -1 : col + row * w;
  };
  return { x, y, width, height, dx, dy, size, point, hit, thickness: size * .35 };
}
