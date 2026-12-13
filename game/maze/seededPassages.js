import { across, openSeam, distances, exits } from './walkableRoutes.js';
import { cutIsland } from './islandShapes.js';

export function stream(seed) {
  let s = seed | 0;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

// Grow from the tip for long runs, or from the whole frontier for dense forks.
function carve(b, random) {
  const { w, h, world, start } = b;
  b.links = new Uint8Array(w * h);
  const pool = [start];
  let incoming = 0;
  const branch = [.19, .27, .15, .11, .09, .07][world];
  while (pool.length) {
    const k = random() < branch ? Math.floor(pool.length * random()) : pool.length - 1;
    const at = pool[k];
    const candidates = [];
    for (let d = 0; d < 4; d++) {
      const next = across(b, at, d);
      if (next < 0 || next === start || b.links[next]) continue;
      candidates.push(d);
      if (world === 2 && !(d % 2)) candidates.push(d, d, d);
      if (world === 3 && d === incoming) candidates.push(d, d, d, d);
    }
    if (!candidates.length) {
      pool.splice(k, 1);
      continue;
    }
    incoming = candidates[Math.floor(random() * candidates.length)];
    openSeam(b, at, incoming);
    pool.push(across(b, at, incoming));
  }
  const braid = [0.13, 0.06, 0.18, 0.13, 0.46, 0.12][world];
  for (let i = 0; i < w * h; i++) {
    if (exits(b, i).length !== 1 || random() > braid) continue;
    openSeam(b, i, Math.floor(random() * 4));
  }
}

export function growMaze(b, random) {
  const { w, h, stage } = b;
  b.start = (h - 1) * w;
  b.exit = w - 1;
  cutIsland(b);
  const desired = w + h - 2 + Math.floor((stage + 4) * w / 18);
  let longest = -1;
  for (let attempt = 0; attempt < (b.daily?24:1); attempt++) {
    carve(b, random);
    const search = distances(b, b.exit);
    const length = search[b.start];
    if (length<0 || search.some((d,i)=>d<0 && b.mask[i])) throw Error('Disconnected quilt '+b.id);
    if (length > longest) {
      b.original = b.links;
      b.walk = search;
      longest = length;
    }
    if (length >= desired && length <= desired * 2) {
      b.original = b.links;
      b.walk = search;
      break;
    }
  }
  b.links = b.original.slice();
  b.par = b.walk[b.start];
  const slack=(.8-.66*b.originalIndex/95)*(b.sprint?.58:1);
  b.limit = b.par + Math.max(5, Math.ceil(b.par * slack));
}
