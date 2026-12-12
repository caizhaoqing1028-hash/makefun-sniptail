import { courseInfo } from './sixQuilts.js';

export const changes = [
  ['SNIP WALLS', '6 yarn per shortcut'],
  ['THORNS', 'Lose up to 4 yarn'],
  ['GOLD SEAMS', '9 yarn per cut'],
  ['ICE LANES', 'Slide to the bend'],
  ['DOUBLE LEAP', '2 walls for 7 yarn'],
  ['TIGHT LIMITS', 'Less room for error']
];

// The bars track the growing board, independent of the shape of this seed.
export function areaBand(index) {
  const { w,h } = courseInfo(index);
  const sizes = [78,105,136,171,210,253];
  return sizes.filter(low=>w*h>=low).length;
}

export function arrowPick(index, d) {
  const row = Math.floor(index%16/4);
  const column = Math.floor(index/16)*4 + index%4;
  const x = (column+[1,0,-1,0][d]+24)%24;
  const y = (row+[0,1,0,-1][d]+4)%4;
  return Math.floor(x/4)*16+y*4+x%4;
}
