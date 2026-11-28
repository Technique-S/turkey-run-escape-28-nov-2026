// Tiny WebAudio foley: every sound is synthesised here, so the game ships no audio files.
(function () {
  const TR = window.TR;
  let ctx = null;
  let muted = false;

  function context() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { muted = true; return null; }
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, volume, slide) {
    const ac = context();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), ac.currentTime + dur);
    gain.gain.setValueAtTime(volume || 0.09, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  function noise(dur, volume) {
    const ac = context();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    const gain = ac.createGain();
    src.buffer = buf;
    gain.gain.value = volume || 0.08;
    src.connect(gain);
    gain.connect(ac.destination);
    src.start();
  }

  TR.audio = {
    unlock: function () { context(); },
    step: function () { tone(150, 0.05, 'triangle', 0.035, 90); },
    jump: function () { tone(320, 0.16, 'square', 0.045, 620); },
    pickup: function () { tone(780, 0.10, 'triangle', 0.07, 1180); },
    cluck: function () { tone(560, 0.06, 'sawtooth', 0.045, 380); tone(430, 0.08, 'sawtooth', 0.03, 300); },
    throwCorn: function () { tone(900, 0.13, 'triangle', 0.05, 260); },
    thud: function () { noise(0.22, 0.16); tone(110, 0.22, 'sawtooth', 0.07, 55); },
    swish: function () { noise(0.12, 0.06); },
    warn: function () { tone(240, 0.18, 'square', 0.06, 180); },
    fanfare: function () {
      [523, 659, 784, 1047].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.34, 'triangle', 0.08, f); }, i * 140);
      });
    },
    caught: function () {
      [420, 330, 250, 170].forEach(function (f, i) {
        setTimeout(function () { tone(f, 0.30, 'sawtooth', 0.07, f * 0.8); }, i * 150);
      });
    }
  };
})();
