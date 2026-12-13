export function lift(r) {
  return [...r.board.spools].filter(n=>!r.visited.has(n));
}
