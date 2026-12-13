import { exits } from '../maze/walkableRoutes.js';

// Span a hazardous stretch and leave a safe patch at the landing.
export function patch(r) {
  const route=exits(r.board,r.cell);
  const near=new Set([...route,...route.flatMap(n=>exits(r.board,n))]);
  return [...near].filter(n=>n!==r.cell&&(r.board.thorns.has(n)||r.board.traps.has(n)));
}
