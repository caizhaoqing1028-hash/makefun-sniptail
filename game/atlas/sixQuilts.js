export const quilts = [
  ['Cloverbank', 'New tile +1 yarn. Spools +5. Empty cliff ends cost 4 steps.', 'Garden'],
  ['Petal Vale', 'Thorns take 4 yarn. Jump over them.', 'Grove'],
  ['Amber Gorge', 'Gold seams cost 3 extra yarn to snip.', 'Ridgeline'],
  ['Glacier Bay', 'Ice carries you to the next bend.', 'Fjord'],
  ['Velvet Dusk', 'Stars expand your light. Leap over gaps for 7 yarn.', 'Braid'],
  ['Crown Orchard', 'Watch the shorter step allowance.', 'Finale']
];

export const courses = quilts.length * 16;
// Hand-picked for a rising walk par, playable detours and meaningful cuts.
const islandSeeds=[
  2380884186, 12341041, 17794868, 20421012, 18020164, 3994397, 8400934, 19719585,
  6008005, 4340260, 236928757, 35460611, 19026077, 610147991, 54031216, 303343,
  41679217, 18437298, 7134485, 32801009, 123415918, 34387782, 59949577, 32309040,
  1107717, 8760853, 4160696, 39567017, 30044597, 31832909, 23881424, 13102256,
  3998752, 40557092, 26740783, 13029203, 19425591, 10741003, 31589993, 46155243,
  60092119, 29938086, 21148769, 65457055, 7759295, 52067581, 28616204, 65279273,
  86966095, 49376303, 91485280, 50753618, 93595698, 68259199, 33706548, 133311746,
  25448795, 53209899, 88930407, 14057091, 140996558, 109062132, 10834249, 12727290,
  54312622, 31699077, 70770913, 82613209, 13395259, 122007151, 60120231, 147367407,
  39504456, 11130816, 139117573, 91473797, 49171200, 9591557, 68771361, 45005797,
  47527212, 58636405, 17066911, 10267445, 106102399, 76367282, 55534130, 13650449,
  49894602, 34926274, 83947365, 95056558, 79040940, 52342964, 74762889, 33717040
];

export function dateKey() {
  return new Date().toISOString().slice(0, 10);
}

export function courseInfo(id) {
  const stitch = typeof id === 'string' && id.startsWith('stitch.');
  const daily = typeof id === 'string' && !stitch;
  const number = stitch ? Number(id.slice(7)) : id;
  const seed = daily ? Number(id.replaceAll('-', '')) : islandSeeds[number];
  const index = daily ? seed % courses : number;
  if (!Number.isInteger(index) || index<0 || index>=courses) throw RangeError('Invalid quilt number');
  const world = Math.floor(index / 16);
  const stage = index % 16;
  const [name, hint, style] = quilts[world];
  return { id, daily, stitch, index, seed, name, world, stage, hint, style,
    sprint: daily || stage % 4 === 3,
    w: 13 + world * 2 + (stage >= 8 ? 2 : 0),
    h: 6 + world + (stage >= 8 ? 1 : 0) };
}
