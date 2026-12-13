import { freshStitch, value } from '../tail/growOrSpendYarn.js';
import { compareCuts, cutRoute } from '../tools/snipWallOrLeap.js';
import { markBranch, pullToFork } from '../tools/reelBackToFork.js';
import { prepareGoals, takeStar } from '../depth/starStitch.js';
import { reveal } from '../map/fillAsYouExplore.js';
import { chargeMistake } from '../depth/wrongTurnCost.js';
import { nearTrap } from '../feel/deadEndWarning.js';
import { settleStep } from '../feel/finishAtTheGate.js';
import { hatch,chase } from '../depth/threadMoths.js';
import { setHazards,snag } from '../depth/sidePathHazards.js';
import { routes,useRoute } from '../tools/yarnRoutes.js';
import { buildQuilt } from '../maze/placeRewardsAndHazards.js';
import { across, slideDirection } from '../maze/walkableRoutes.js';

export function newRun(id) {
  const board = buildQuilt(id);
  const run = {
    board, cell: board.start, facing: 0, dist: board.walk,
    visited: new Set([board.start]), seen: new Set(), thread: [],
    trail: [board.start], doors: [], tape: [], events: [], mistakes: new Map(), faults:[],
    branch: [], reels: new Map(), cord:[board.start],
    steps: 0, penalty: 0, errors: 0, torn: 0, stars: 0, cuts: 0, spent: 0, saved: 0,
    elapsed: 0, state: 'playing'
  };
  prepareGoals(run);
  setHazards(board);
  hatch(run);
  reveal(run, board.start);
  run.options = compareCuts(run);
  run.trap = nearTrap(run);
  return run;
}

export const left = run => run.board.limit - run.steps - run.penalty;

export function carried(run) {
  return run.stars*1200+run.thread.length*value+(run.visited.size-1)*10;
}

export function points(run) {
  const timeBonus = Math.max(0, 2000 - Math.floor(run.elapsed / 50));
  return carried(run)+10+timeBonus+Math.max(0,left(run))*120;
}

export function medals(run) {
  if (run.state !== 'won') return 0;
  return 1 + Number(run.errors === 0) + Number(run.steps < run.board.par);
}

export function perform(run, action, ms) {
  if (run.state !== 'playing') return false;
  if (!Number.isInteger(action) || action < 0 || action > 12+routes.length) return false;
  const ice = glide(run);
  if (ice >= 0 && action !== ice) return false;
  const { board: b, cell: from } = run;
  let d = action % 4;
  const tool = action >= 4;
  let cell;
  if (action>12) {
    cell=useRoute(run,action);
    if(cell==null)return false;
    const dx=cell%b.w-from%b.w,dy=Math.floor(cell/b.w)-Math.floor(from/b.w);
    d=Math.abs(dx)>=Math.abs(dy)?(dx<0?2:0):(dy<0?3:1);
  } else if (action === 12) {
    cell = pullToFork(run);
    if (cell == null) return false;
    const route = run.reels.get(run.steps);
    d = [1,b.w,-1,-b.w].indexOf(cell-route.at(-2));
    run.cord.length = run.knotIndex+1;
  } else if (tool) {
    const type = action < 8 ? 'snip' : 'leap';
    const option = run.options.find(c => c.type === type && c.d === d);
    if (!cutRoute(run, option)) return false;
    cell = option.target;
  } else {
    if (!(b.links[from] & (1 << d))) return false;
    cell = across(b, from, d);
  }
  run.steps++;
  run.facing = d;
  run.cell = cell;
  run.elapsed = Math.round(ms);
  run.trail.push(cell);
  if (action !== 12) run.cord.push(cell);
  markBranch(run,action);
  run.tape.push([run.elapsed, action, cell]);
  freshStitch(run, cell, tool);
  takeStar(run);
  chargeMistake(run);
  snag(run);
  chase(run);
  reveal(run, cell);
  run.options = compareCuts(run);
  run.trap = nearTrap(run);
  settleStep(run,left(run));
  return true;
}

export function glide(run) {
  const { board, cell, facing } = run;
  return slideDirection(board,cell,facing);
}
