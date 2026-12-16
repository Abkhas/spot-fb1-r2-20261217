// Small WebAudio synth for game feedback. No external audio files.

export function createAudio() {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!Ctor) return null;
      try {
        ctx = new Ctor();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, start, duration, type = 'sine', volume = 0.06, endFreq = null) {
    const audio = ensure();
    if (!audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    const t0 = audio.currentTime + start;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq !== null) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  function play(name) {
    if (!enabled) return;
    if (name === 'find') {
      tone(660, 0, 0.09, 'triangle', 0.055);
      tone(880, 0.07, 0.12, 'triangle', 0.05);
    } else if (name === 'bank') {
      tone(523, 0, 0.12, 'triangle', 0.055);
      tone(659, 0.06, 0.14, 'triangle', 0.05);
      tone(784, 0.12, 0.2, 'triangle', 0.05);
    } else if (name === 'carry') {
      tone(440, 0, 0.08, 'sine', 0.055);
      tone(554, 0.06, 0.09, 'sine', 0.055);
      tone(659, 0.12, 0.14, 'sine', 0.055);
    } else if (name === 'wrong') {
      tone(170, 0, 0.16, 'sawtooth', 0.045, 110);
    } else if (name === 'rival') {
      tone(240, 0, 0.12, 'square', 0.035, 180);
      tone(180, 0.12, 0.18, 'square', 0.035, 140);
    } else if (name === 'uv') {
      tone(740, 0, 0.1, 'sine', 0.045);
      tone(1110, 0.08, 0.16, 'sine', 0.04);
    } else if (name === 'hint') {
      tone(880, 0, 0.1, 'sine', 0.05);
      tone(1320, 0.09, 0.14, 'sine', 0.04);
    } else if (name === 'bell') {
      tone(392, 0, 0.35, 'sine', 0.06);
      tone(523, 0.18, 0.4, 'sine', 0.055);
      tone(659, 0.36, 0.55, 'sine', 0.05);
    } else if (name === 'clear') {
      tone(587, 0, 0.1, 'triangle', 0.05);
      tone(784, 0.09, 0.12, 'triangle', 0.05);
      tone(1047, 0.18, 0.18, 'triangle', 0.045);
    }
  }

  return {
    play,
    unlock() { ensure(); },
    setEnabled(value) { enabled = Boolean(value); },
    isEnabled() { return enabled; },
  };
}
