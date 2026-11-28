export function createAudio() {
  let ctx;
  let muted = false;
  let rumbleGain;

  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Rumble oscillator setup
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(40, ctx.currentTime);
    
    rumbleGain = ctx.createGain();
    rumbleGain.gain.setValueAtTime(0, ctx.currentTime);
    
    osc.connect(rumbleGain);
    rumbleGain.connect(ctx.destination);
    osc.start();
  }

  function playTone(freq, type, duration, vol) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  }

  return {
    unlock() {
      init();
    },
    jump() {
      playTone(400, 'square', 0.2, 0.1);
    },
    corn() {
      playTone(800, 'sine', 0.1, 0.1);
    },
    hit() {
      playTone(200, 'sawtooth', 0.5, 0.2);
    },
    caught() {
      playTone(100, 'sawtooth', 1, 0.3);
    },
    escaped() {
      playTone(600, 'sine', 0.5, 0.2);
      playTone(800, 'sine', 0.5, 0.2);
    },
    tick(chase) {
      if (!ctx || muted) return;
      rumbleGain.gain.setTargetAtTime(chase * 0.2, ctx.currentTime, 0.1);
    },
    setMuted(on) {
      muted = on;
      if (ctx && muted) rumbleGain.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    },
    get muted() {
      return muted;
    }
  };
}
