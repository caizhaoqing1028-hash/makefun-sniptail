import { ink, gold, paper, box, print, stitch } from '../art/paint.js';
import { control } from './drawButtons.js';
import { results } from './routeResults.js';
import { arrival } from '../feel/threadBurst.js';
import { pickQuilt } from '../atlas/quiltPicker.js';

function guide(c,ui) {
  box(c,160,62,960,596,30,paper,ink,4);
  stitch(c,170,72,940,576,26,'#ae6652',2);
  print(c,'GROW IT OR SNIP IT?',640,119,42,ink);
  const lines = [
    ['Walk', 'WASD / arrows or click a lane. Reach EXIT in time. Q changes view.'],
    ['Grow', 'Fresh steps add 1 yarn. Red spools add 5. Keep yarn for 100 each.'],
    ['Snip', 'Space opens the marked wall for 6 yarn. Gold seams cost 9.'],
    ['Leap', 'E hops two tiles for 10 yarn. Tab to aim. Click the marked tile.'],
    ['Reel', 'F pulls you back to the last blue fork in one move. Pay 1 per tile.'],
    ['Compare', 'C compares routes. Click the map to expand. T opens the tools.'],
    ['Star Stitch', 'L then Tab. Take stars in order, then exit. No extra steps.'],
    ['Choose', 'Gold trail = yarn at risk. Each step left at EXIT earns 120.'],
    ['Watch out', 'Dead ends cost 2 steps, cliff ends 4. Thorns take up to 4 yarn.'],
    ['Score', 'Stars add 1,200. Fresh tiles add 10. The time bonus ticks down.'],
    ['Medals', 'Reach the gate, avoid mistakes, beat the on-foot step count.'],
    ['Review', 'V replays a run. B practices from there. C races a finish against par.']
  ];
  lines.forEach(([tag,text],i) => {
    const y = 164+i*33;
    print(c,tag,211,y,19,'#b22b3d','left');
    print(c,text,350,y,19,ink,'left',714);
  });
  print(c,ui.run.board.name + '   /   ' + ui.run.board.hint,640,563,20,'#006d58');
  control(c,ui,'resume',475,594,330,40,gold,'Got it   /   Esc');
}

export function overlays(c, ui, now) {
  if (ui.screen === 'play') return;
  ui.buttons = [];
  if (ui.screen === 'landing') return arrival(c,ui,now);
  box(c,0,0,1280,720,0,'#25123472');
  if (ui.screen === 'atlas') return pickQuilt(c,ui,now);
  if(ui.screen==='map'||ui.screen==='kit')return detail(c,ui);
  if (ui.screen === 'guide') return guide(c,ui);
  if (ui.screen === 'result') return results(c,ui,now/1000);
  const b = ui.run.board;
  box(c,325,124,630,451,28,paper,ink,5);
  stitch(c,335,134,610,431,23,'#bf705d',2);
  print(c,'PAUSED',640,191,51);
  print(c,b.name+'   /   '+(b.daily?b.id:'Seed '+b.seed)+'   /   Par '+b.par,640,242,21,'#764457');
  print(c,ui.practice?'Practice only. Retry to start a scored run.':b.hint,640,283,20,ink,'center',568);
  control(c,ui,'resume',386,333,508,52,gold,'Resume   P',ink,23);
  control(c,ui,'retry',386,402,246,50,'#ffac75','Retry   R');
  control(c,ui,'atlas',648,402,246,50,'#9fe09a','Atlas   L');
  control(c,ui,'guide',386,470,246,50,paper,'How to play   H');
  control(c,ui,'daily',648,470,246,50,paper,'Daily   D');
}

import { stitchMap } from './raceHeader.js';
import { exploredPercent } from '../map/fillAsYouExplore.js';
import { routes } from '../tools/yarnRoutes.js';
import { icon } from './cutOrKeep.js';

function detail(c,ui) {
  const r=ui.run;
  box(c,56,40,1168,640,30,paper,ink,5);
  stitch(c,66,50,1148,620,23,'#b97142',2);
  if(ui.screen==='map'){
    print(c,'THE MAP FILLS AS YOU GO   ·   '+exploredPercent(r)+'%',640,95,46,ink,'center',1080);
    stitchMap(c,r,114,149,1052,358,true);
    const m=r.moth;
    print(c,r.board.name.toUpperCase()+'    /    '+r.seen.size+' OF '+r.board.area+' TILES    /    '+r.steps+' STEPS',640,547,25,ink);
    print(c,m.name.toUpperCase()+' MOTH   ·   '+(m.cooldown?'RESTING': '1 AND 2 SHOW ITS NEXT MOVES')+'   ·   BITE  −'+m.bite+' YARN',640,585,21,'#962449');
  }else{
    print(c,'12 WAYS TO SPEND YOUR TAIL',640,100,44);
    const tools=[['Snip',6,'Open one wall forever. Gold costs 9'],['Leap',10,'Jump two tiles. Late gaps cost 7'],['Reel',0,'Return to a fork for 1 per tile'],...routes.map(([n,p,,h])=>[n,p,h])];
    for(const [i,[name,cost,help]] of tools.entries()){
      const x=i<6?122:670, y=172+i%6*64;
      icon(c,i,x,y);
      print(c,(i+1)+'   '+name.toUpperCase()+'   /   '+(cost?cost+' YARN':'1 PER TILE'),x+34,y-10,20,'#07654e','left');
      print(c,help,x+34,y+14,18,ink,'left',450);
    }
    print(c,'Keys 1–9, 0, −, =   /   × shows uses affordable now. All tools share one tail.',640,554,21,ink);
    print(c,'Dodge the pink moth. ! marks a snag. Gold yarn shows the cost before you act.',640,586,19,'#91293e');
  }
  control(c,ui,'resume',485,611,310,42,gold,'Back   Esc');
}
