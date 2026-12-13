export function across(board, cell, direction, stride = 1) {
  const { w, h } = board;
  const x = cell % w + [1, 0, -1, 0][direction] * stride;
  const y = Math.floor(cell / w) + [0, 1, 0, -1][direction] * stride;
  const next=y*w+x;
  return x >= 0 && x < w && y >= 0 && y < h && board.mask[next] ? next : -1;
}

export function openSeam(board, cell, dir) {
  const other = across(board, cell, dir);
  if (other < 0) return;
  board.links[cell] |= 1 << dir;
  board.links[other] |= 1 << (dir ^ 2);
}

export function edgeId(a, b) {
  return Math.min(a, b) * 2 + Number(Math.abs(a - b) > 1);
}

export function slideDirection(board, cell, d) {
  return board.ice.has(cell) && [5,10].includes(board.links[cell])
    && (board.links[cell] & (1 << d)) ? d : -1;
}

export function exits(board, i) {
  const neighbors = [];
  for (let d = 0; d < 4; d++) {
    if (board.links[i] & (1 << d)) neighbors.push(across(board, i, d));
  }
  return neighbors;
}

export function distances(board, start) {
  const dist = new Int16Array(board.links.length).fill(-1);
  const frontier = [start];
  dist[start] = 0;
  for (let head = 0; head < frontier.length; head++) {
    const cell = frontier[head];
    for (const n of exits(board, cell)) {
      if (dist[n] !== -1) continue;
      frontier.push(n);
      dist[n] = dist[cell] + 1;
    }
  }
  return dist;
}

export function pathTo(board, start, to) {
  const dist = distances(board, to);
  const route = [];
  let i = start;
  while (dist[i] > 0) {
    i = exits(board, i).find(n => dist[n] === dist[i] - 1);
    route.push(i);
  }
  return route;
}
