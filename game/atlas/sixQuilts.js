export const quilts = [
  ['Cloverbank', 'Pluck spools at the tips of side paths.', 'Garden'],
  ['Petal Vale', 'Thorns take 4 yarn. Jump over them.', 'Grove'],
  ['Honey Hill', 'Gold seams cost 3 extra yarn to snip.', 'Ridgeline'],
  ['Glacier Bay', 'Ice carries you to the next bend.', 'Fjord'],
  ['Velvet Dusk', 'Cross two walls in a leap to save yarn.', 'Braid'],
  ['Crown Orchard', 'Watch the shorter step allowance.', 'Finale']
];

export const courses = quilts.length * 16;

export function dateKey() {
  return new Date().toISOString().slice(0, 10);
}

export function courseInfo(id) {
  const daily = typeof id === 'string';
  const seed = daily ? Number(id.replaceAll('-', '')) : 79829 + 7919 * id;
  const index = daily ? seed % courses : id;
  const world = Math.floor(index / 16);
  const stage = index % 16;
  const [name, hint, style] = quilts[world];
  return { id, daily, index, seed, name, world, stage, hint, style,
    sprint: daily || stage % 4 === 3,
    w: 13 + world * 2 + (stage >= 8 ? 2 : 0),
    h: 6 + world + (stage >= 8 ? 1 : 0) };
}
