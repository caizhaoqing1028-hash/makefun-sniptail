import { ink, paper, box, line, print, gradient } from '../art/paint.js';
import { spool, scissors, wings } from '../art/sewingKit.js';
import { value, capacity } from '../tail/growOrSpendYarn.js';
import { points } from '../run/timedAndCountedRun.js';
import { split } from '../race/personalGhost.js';
import { control, clock, formatted } from './drawButtons.js';

export function chosen(ui, type) {
  const focus = ui.run.options[ui.focus];
  if (!type || focus?.type === type) return focus;
  return ui.run.options.find(c => c.type === type);
}

function ticket(c, ui, type, x) {
  const cut = chosen(ui,type);
  const active = cut && cut === chosen(ui,ui.toolHover);
  const snip = type === 'snip';
  const color = cut?.ready ? (active ? '#b5ed54' : '#a8eace') : '#ecd8bd';
  const y = control(c,ui,type,x,618,225,57,color,'');
  const name = snip ? 'SNIP' : 'LEAP';
  const price = cut?.cost ?? (snip ? 6 : 10);
  const save = cut?.saved ?? 0;
  if (snip) scissors(c,x+29,y+31,1.04);
  else wings(c,x+29,y+30,1);
  print(c,name + '  −' + price + ' YARN', x+53,y+16,17,ink,'left',120);
  box(c,x+181,y+7,36,20,5,ink);
  print(c,snip ? 'SPC' : 'E',x+199,y+17,12,paper);
  const msg = !cut ? (snip ? 'Find a wall' : 'No landing') :
    !cut.ready ? 'Need ' + (price-ui.run.thread.length) + ' more yarn' :
    cut.warning ? cut.warning+' !' :
    save > 0 ? 'SAVE ' + save + (save===1?' STEP':' STEPS') : save < 0 ? 'DETOUR  +' + (-save) : 'SAME DISTANCE';
  const arrow = cut?.ready ? ['→ ','↓ ','← ','↑ '][cut.d] : '';
  print(c,arrow+msg,x+52,y+40,18,cut?.ready && !cut.warning && save>0 ? '#00523e':'#893641','left',162);
}

export function hem(c, ui) {
  const run = ui.run, b = run.board;
  box(c,-4,604,1288,132,22,gradient(c,608,90,'#fff9d9','#ffe6b2'),ink,4);
  spool(c,38,646,1.5);
  print(c,'TAIL  ' + run.thread.length + ' / ' + capacity,73,630,22,ink,'left',164);
  print(c,'KEEP  +' + formatted(value * run.thread.length),332,631,17,'#aa2d35','right',119);
  box(c,72,650,260,19,9,'#8d5146',ink,2);
  for (let i=0; i<capacity; i++) {
    box(c,76+i*10.55,653,9,13,3,i<run.thread.length ? '#ff5832':'#ddad8b');
    if (i<run.thread.length) line(c,[78+i*10.55,657,82+i*10.55,656],'#ffcf80',2.4);
  }
  ticket(c,ui,'snip',349);
  ticket(c,ui,'leap',585);
  control(c,ui,'cycle',821,618,90,57,'#fffaf0','');
  print(c,'TAB',866,635,15,'#865148');
  print(c,'Aim  ↻',866,656,17);
  print(c,'SCORE',993,628,15,'#87534f');
  print(c,formatted(points(run)),993,654,27,ink,'center',140);
  line(c,[1070,620,1070,671],'#d7a87d',2);
  if (ui.ghost) {
    const gap = split(run,ui.ghost);
    print(c,'PB GHOST  ' + clock(ui.ghost.time),1175,630,16,'#433f99','center',186);
    const delta = Math.abs(gap/1000).toFixed(1) + 's';
    const status = gap == null ? formatted(ui.ghost.score) + ' PTS' : gap === 0 ? 'EVEN' :
      delta + (gap < 0 ? ' AHEAD' : ' BEHIND');
    print(c,status,1175,655,21,gap > 0 ? '#b32642' : '#006856','center',186);
  } else {
    print(c,'ON FOOT  ' + b.par + ' STEPS',1175,630,16,'#87534f');
    print(c,b.sprint ? 'SPRINT' : 'BEAT PAR',1175,655,21,'#00735b');
  }
  box(c,0,686,1280,34,0,ink);
  print(c,'WASD / Click   ·   R Retry   ·   P Pause   ·   M Sound   ·   L Atlas',16,703,16,paper,'left',485);
  const rule = b.index===0 ? 'New tile  +1 yarn    /    Red spool  +5    /    Empty dead end  −2 steps' : b.hint;
  const proof = ui.ghost ? 'PB REPLAY EXACT' : 'INPUT REPLAY';
  const status = run.steps<4 ? rule : '96 MAZES   /   6 QUILTS   /   24 SPRINTS   /   DAILY   /   '+proof;
  print(c,status,1264,703,21,'#ffd876','right',744);
}
