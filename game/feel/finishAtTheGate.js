export function settleStep(run, remaining) {
  if (run.cell === run.board.exit && run.goal===run.board.exit) run.state = 'won';
  else if (remaining <= 0) run.state = 'lost';
  if (run.state !== 'playing') run.events.push({ kind: run.state, cell: run.cell });
}

export function gateCelebration(ui, now) {
  const win = ui.run.state === 'won';
  ui.screen = 'landing';
  ui.durationAtGate = win ? 1150 : 540;
  ui.until = now + ui.durationAtGate;
  ui.effects = ui.effects.filter(e => ['star','won','lost'].includes(e.kind));
}
