import { print, box, ink, stamp } from '../art/paint.js';
import { glint } from '../art/embroidery.js';
import { scissors, wings } from '../art/sewingKit.js';

export function emit(ui, now) {
  for (const e of ui.run.events.splice(0)) {
    ui.effects.push({ ...e, left:ui.run.thread.length, at: now });
    ui.audio.play(e.kind);
  }
}

export function bursts(c, ui, now) {
  const g = ui.geo;
  ui.effects = ui.effects.filter(e => now - e.at < 1500);
  for (const e of ui.effects) {
    const a = (now - e.at)/1000;
    const [x,y] = g.point(e.cell);
    const win = e.kind === 'won';
    if (e.kind === 'lost' || a < 0) continue;
    const ttl = win ? 1.5 : 1.04;
    c.save();
    c.globalAlpha = Math.min(1,Math.max(0,(ttl-a)*3));
    const cut = ['snip','leap'].includes(e.kind);
    let ox = x, oy = y;
    if (cut) {
      const [u,v] = g.point(e.from);
      ox = (x+u)/2;
      oy = (y+v)/2;
      if (e.kind === 'leap') {
        const route = new Path2D();
        route.moveTo(u,v);
        const a1 = (x-u)/Math.hypot(x-u,y-v);
        const a2 = (y-v)/Math.hypot(x-u,y-v);
        route.quadraticCurveTo(ox,oy-80,x-a1*17,y-a2*17-14);
        for (const [tint,w] of [['#423359',12],['#fff3cd',9],['#15bfd4',5]]) {
          c.lineWidth = w;
          c.strokeStyle = tint;
          c.stroke(route);
        }
        wings(c,ox,oy-43,1.28);
      } else scissors(c,ox,oy,1.08,a*2-1.2);
    }
    for (let n=0; n<(win?105:cut?42:19); n++) {
      const f = n*2.39;
      const speed = (win ? 900 : cut ? 218 : 118) * (.3+(n*17%11)*.074);
      const px = ox + Math.cos(f)*speed*a;
      const py = oy + Math.sin(f)*speed*a - (win?450:80)*a + (win?530:124)*a*a;
      const tone = ['#ff582c','#ffc62b','#fff9ae','#40e7b3','#ff95ad'][n%5];
      stamp(c, px, py, win?1.7:1, f+a*5, () => {
        if (n%3) box(c,-3,-5,6,10,1,tone);
        else glint(c,0,0,7,'#fff');
      });
    }
    const msg = { tool:e.name?.toUpperCase()+'   −'+e.cost+' YARN',moth:'MOTH   −'+e.amount+' YARN',
      snag:e.name+'  −'+e.steps+' STEPS  −'+e.torn+' YARN',dead:e.amount===4?'CLIFF END  −4':'WRONG TURN  −2', thorn:'OUCH  −' + e.amount + ' YARN', reel:'REEL!',
      unlock:'GATE OPEN!', locked:'LOCKED  ·  GET STAR '+e.next, order:'GET STAR '+e.next+' FIRST',
      star:'STAR  +1,200', spool:'+'+e.amount+' YARN', snip:'SNIP!', leap:'LEAP!' }[e.kind];
    const reel=e.kind==='reel';
    if ((cut || reel) && ui.screen !== 'replay' && e === ui.effects.findLast(item=>['snip','leap','reel'].includes(item.kind))) {
      const bx = Math.min(1010,Math.max(270,ox));
      const by = oy>351 ? 185 : 502;
      stamp(c,bx,by,.82+.18*Math.min(1,a*8),-.04,() => {
        box(c,-218,-59,436,118,19,'#332443','#fff7bc',4);
        const net = e.saved>0 ? '−'+e.saved+(e.saved===1?' STEP':' STEPS') : e.saved<0?'DETOUR':'EVEN';
        const caption=reel ? e.cost+' TILES IN 1 STEP' : (e.gap?'GAP LEAP!':msg)+'  '+net;
        print(c,caption,0,-17,44,reel?'#7df6ff':'#fff779','center',408);
        const detail=reel?'REEL BACK  /  −'+e.cost+' YARN':e.cost+' YARN SPENT   /   '+e.left+' LEFT';
        print(c,detail,0,29,23,'#fff6d6');
      });
    } else if (msg && !cut && !reel) {
      const bx = Math.max(118,Math.min(1162,x));
      const by = y + (y < 242 ? 1 : -1) * (g.size*.49+26+a*26);
      print(c,msg,bx,by,20,'#fff48a','center',195,ink,6);
    }
    c.restore();
  }
}

export function arrival(c, ui, now) {
  if (ui.run.state !== 'won') return;
  const age = 1-(ui.until-now)/ui.durationAtGate;
  if (age < .1 || age > 1) return;
  const time = Math.min(1,(age-.1)*2.25);
  const easing = 1-(1-time)**3;
  const [x,y] = ui.geo.point(ui.run.board.exit);
  c.save();
  c.globalAlpha = Math.min(1,(1-age)*8,time*6);
  for (let n=0; n<44; n++) {
    const a = n*2.4;
    const r = (n%7+4)*40*age;
    const px = 640+Math.cos(a)*r*1.6;
    const py = 322+Math.sin(a)*r*.8+180*age*age;
    stamp(c,px,py,1,a+age*9,()=>{
      box(c,-4,-9,8,18,2,['#eb4540','#fff684','#4ccbbb','#ffc029'][n%4],ink,1.4);
    });
  }
  stamp(c,x+(640-x)*easing,y+(347-y)*easing,.35+.65*easing+.12*Math.sin(time*Math.PI),-.08*easing,()=>{
    print(c,'HOME!',0,4,105,'#e36b2a','center',493,ink,21);
    print(c,'HOME!',0,-4,105,'#ffe253','center',493,ink,13);
    const finish = ui.run.stars===3?'ALL 3 STARS!':'GATE REACHED';
    print(c,finish,0,77,28,'#fffada','center',411,ink,9);
  });
  c.restore();
}
