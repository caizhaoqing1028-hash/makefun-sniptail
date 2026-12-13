import { across, edgeId, exits, pathTo } from './walkableRoutes.js';
import { courseInfo } from '../atlas/sixQuilts.js';
import { growMaze, stream } from './seededPassages.js';
import { reachableStars } from './starDetoursWithinBudget.js';

export function buildQuilt(id) {
  const b = courseInfo(id);
  const random = stream(b.seed);
  growMaze(b, random);
  const main = new Set([b.start, ...pathTo(b, b.start, b.exit)]);
  b.spools = new Set();
  b.stars = new Set();
  b.thorns = new Set();
  b.ice = new Set();
  b.gold = new Set();
  const tips = [];
  for (let i = 0; i < b.links.length; i++) {
    if (!b.mask[i] || i === b.exit || i === b.start) continue;
    const ways = exits(b, i).length;
    if (!main.has(i) && ways === 1) tips.push(i);
    if (b.world >= 1 && ways === 2 && !main.has(i) && random() < 0.09) b.thorns.add(i);
    if (b.world >= 3 && [5, 10].includes(b.links[i]) && !b.thorns.has(i)
        && random() < (b.world === 3 ? 0.45 : 0.14)) b.ice.add(i);
    if (b.world >= 2) {
      for (let d = 0; d < 2; d++) {
        const n = across(b, i, d);
        if (n >= 0 && !(b.links[i] & (1 << d)) && random() < 0.22) {
          b.gold.add(edgeId(i, n));
        }
      }
    }
  }
  for (let n = tips.length; n > 1; n--) {
    const swap = Math.floor(n * random());
    [tips[n - 1], tips[swap]] = [tips[swap], tips[n - 1]];
  }
  reachableStars(b,tips,main);
  for (const i of tips) {
    if (b.spools.size >= 2+b.world) break;
    if (!b.stars.has(i) && b.walk[i] < b.limit && !pathTo(b,b.start,i).includes(b.exit)) b.spools.add(i);
  }
  return b;
}
