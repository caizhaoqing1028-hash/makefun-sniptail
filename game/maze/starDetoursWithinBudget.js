import { distances, pathTo } from './walkableRoutes.js';

// Try each possible order. Once the gate is entered, a run cannot leave it.
export function starTour(board, goals) {
  const walks = new Map();
  function leg(a, z) {
    const key = a * board.links.length + z;
    if (!walks.has(key)) walks.set(key,pathTo(board,a,z));
    return walks.get(key);
  }
  let shortest = null;
  function next(at, rest, trail) {
    if (trail.length + board.walk[at] > board.limit) return;
    if (!rest.length) {
      const route = trail.concat(leg(at,board.exit));
      if (shortest == null || route.length < shortest.length) shortest = route;
      return;
    }
    for (const goal of rest) {
      const path = leg(at,goal);
      if (!path.includes(board.exit)) next(goal,rest.filter(n=>n!==goal),trail.concat(path));
    }
  }
  next(board.start,goals,[]);
  return shortest;
}

export function reachableStars(b, tips, main) {
  const from = distances(b,b.start);
  const eligible = tips.filter(n => from[n]+b.walk[n] <= b.limit);
  const walk = [...main].filter(n => n!==b.start && n!==b.exit && !b.ice.has(n));
  for (const ratio of [.25,.6,.84]) {
    const i = walk[Math.floor(walk.length * ratio)];
    if (i != null) eligible.push(i);
  }
  for (const i of [...eligible,...walk]) {
    if (b.stars.size === 3) break;
    if (starTour(b,[...b.stars,i])) b.stars.add(i);
  }
  if (b.stars.size !== 3) throw Error('A star tour needs three distinct stops.');
  b.tour = starTour(b,[...b.stars]);
}
