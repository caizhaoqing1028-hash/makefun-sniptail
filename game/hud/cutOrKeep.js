import { ink, paper, box, line, print, gradient } from '../art/paint.js';
import { spool, scissors, wings } from '../art/sewingKit.js';
import { value, capacity } from '../tail/growOrSpendYarn.js';
import { reelOffer } from '../tools/reelBackToFork.js';
import { carried,points } from '../run/timedAndCountedRun.js';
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
  const y = control(c,ui,type,x,618,193,57,color,'');
  const name = snip ? 'SNIP' : cut?.gap?'GAP LEAP':'LEAP';
  const price = cut?.cost ?? (snip ? 6 : 10);
  const save = cut?.saved ?? 0;
  if (snip) scissors(c,x+23,y+30,.91);
  else wings(c,x+23,y+30,.86);
  print(c,name + '  −' + price + ' YARN', x+45,y+16,16,ink,'left',102);
  box(c,x+153,y+7,33,20,5,ink);
  print(c,snip ? 'SPC' : 'E',x+169,y+17,12,paper);
  const msg = !cut ? (snip ? 'Find a wall' : 'No landing') :
    !cut.ready ? 'Need ' + (price-ui.run.thread.length) + ' more yarn' :
    cut.warning ? cut.warning+' !' :
    save > 0 ? 'SAVE ' + save + (save===1?' STEP':' STEPS') : save < 0 ? 'DETOUR  +' + (-save) : 'SAME DISTANCE';
  const arrow = cut?.ready ? ['→ ','↓ ','← ','↑ '][cut.d] : '';
  print(c,arrow+msg,x+42,y+40,17,cut?.ready && !cut.warning && save>0 ? '#00523e':'#893641','left',144);
}

function reel(c,ui) {
  const offer=reelOffer(ui.run);
  const x=683;
  const y=control(c,ui,'reel',x,618,160,57,offer?.ready?'#87eafa':'#e7dbc9','');
  const header=offer ? 'REEL  −'+offer.cost+' YARN' : 'REEL';
  const label=!offer ? 'Pass a fork' : offer.ready ? '↶ '+offer.cost+' tiles back' : 'Short on yarn';
  print(c,header,x+12,y+16,16,ink,'left',106);
  box(c,x+124,y+7,28,20,5,ink);
  print(c,'F',x+138,y+17,13,paper);
  print(c,label,x+80,y+40,17,offer?.ready?'#144477':'#783544','center',145);
}

export function hem(c, ui) {
  const run = ui.run, b = run.board;
  box(c,-4,604,1288,132,22,gradient(c,608,90,'#fff9d9','#ffe6b2'),ink,4);
  spool(c,32,646,1.17);
  print(c,'TAIL  ' + run.thread.length + '/' + capacity,60,630,20,ink,'left',109);
  print(c,'KEEP +' + formatted(value * run.thread.length),270,631,16,'#aa2d35','right',96);
  box(c,59,650,211,19,9,'#8d5146',ink,2);
  const selected=chosen(ui,ui.toolHover);
  const spend=ui.toolHover==='reel'?reelOffer(run):selected;
  const count=spend?.ready && (ui.aimed||ui.toolHover||spend.saved>0)?spend.cost:0;
  for (let i=0; i<capacity; i++) {
    const x=63+i*8.5;
    box(c,x,653,7,13,2,i<count?'#ffcb2c':i<run.thread.length ? '#ff5832':'#ddad8b');
    if (i<run.thread.length) line(c,[x+2,657,x+5,656],'#ffcf80',2);
  }
  ticket(c,ui,'snip',279);
  ticket(c,ui,'leap',481);
  reel(c,ui);
  control(c,ui,'cycle',852,618,68,57,'#fffaf0','');
  print(c,'TAB',886,635,15,'#865148');
  print(c,'Aim ↻',886,656,16);
  const won=run.state==='won';
  print(c,won?'FINAL SCORE':'RUN SCORE',993,628,15,'#87534f');
  print(c,formatted(won?points(run):carried(run)),993,654,27,ink,'center',140);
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
  print(c,'WASD / Click   ·   C Compare   ·   R Retry   ·   L Atlas',16,703,16,paper,'left',392);
  control(c,ui,'view',423,690,117,23,'#a9eae3',ui.scenic?'Q   Overhead':'Q   Sky view',ink,14,7);
  const rule=b.index===0?'Walk on fresh cloth for yarn. Spend 6 to cut a wall.':b.hint;
  const proof = ui.ghost ? 'PB GHOST' : 'REPLAY';
  const status = b.stitch ? (run.goal===b.exit?'ALL STARS STITCHED   /   EXIT OPEN!':'STAR STITCH   /   1 → 2 → 3 OPENS THE EXIT   /   TARGET '+(run.stars+1))
    : run.steps<4 ? rule : b.world===4?'STARLIGHT   /   '+(run.stars+1)+' TILE REACH    ·    LEAP A GAP FOR 7 YARN':
      '96 MAZES  /  6 SKY ISLANDS  /  STAR STITCH  /  DAILY  /  '+proof;
  print(c,ui.practice?'PRACTICE   /   NO RECORDS   /   R TO RESTART FOR SCORE':status,1264,703,20,'#ffd876','right',698);
}
