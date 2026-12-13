export function soundKit() {
  let context, muted = false;
  const phrases = {
    tool:[710,947,1420],snag:[174,144],moth:[351,290,172],step:[390], bump:[122,94], snip:[840,1240,970], leap:[492,664,988,1319],
    reel:[1568,1318,1046,784,1046],
    unlock:[659,988,1319,1976], locked:[277,233], order:[392,330],
    star:[880,1108,1319,1760], spool:[587,784,1174], thorn:[220,131], dead:[247,185],
    won:[523,659,784,1046,1318,1568,2093], lost:[440,330,294,220], click:[660,880]
  };
  return {
    enable(silent) {
      muted = silent;
      if (muted || !window.AudioContext) return;
      try {
        context ??= new AudioContext();
        if (context.state === 'suspended') context.resume().catch(() => {});
      } catch { muted = true; }
    },
    play(name, pitch=1) {
      if (muted || !context || !(name in phrases)) return;
      const beat = name === 'step' ? .057 : name === 'won' ? .31 : .15;
      phrases[name].forEach((frequency, i) => {
        const at = context.currentTime + i * beat * .48;
        const tone = context.createOscillator();
        const env = context.createGain();
        tone.type = ['dead','thorn','bump','snip'].includes(name) ? 'triangle' : 'sine';
        tone.frequency.setValueAtTime(frequency*pitch*1.1,at);
        tone.frequency.exponentialRampToValueAtTime(frequency*pitch,at+.024);
        env.gain.setValueAtTime(.0001,at);
        env.gain.exponentialRampToValueAtTime(name==='step'?.032:.08,at+.006);
        env.gain.exponentialRampToValueAtTime(.0001,at+beat);
        tone.connect(env).connect(context.destination);
        tone.start(at);
        tone.stop(at+beat+.01);
      });
    }
  };
}
