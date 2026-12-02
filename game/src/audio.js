// Sunnyplot Garden — tiny WebAudio sound kit. Every sound is synthesized
// with oscillators and filtered noise, so the game ships no audio files.
export function createSoundKit() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, startAt, dur, type, vol) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime + startAt);
    gain.gain.exponentialRampToValueAtTime(vol, ac.currentTime + startAt + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + startAt + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + startAt);
    osc.stop(ac.currentTime + startAt + dur + 0.05);
  }

  function noiseBurst(startAt, dur, cutoff, vol) {
    const ac = ensureContext();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = ac.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start(ac.currentTime + startAt);
  }

  return {
    get muted() { return muted; },
    setMuted(value) { muted = !!value; },
    unlock() { ensureContext(); },
    plant() { tone(420, 0, 0.12, 'sine', 0.18); tone(640, 0.07, 0.14, 'sine', 0.15); },
    water() { noiseBurst(0, 0.35, 1400, 0.22); tone(300, 0.05, 0.2, 'triangle', 0.06); },
    harvest() { tone(523, 0, 0.12, 'triangle', 0.2); tone(659, 0.09, 0.12, 'triangle', 0.2); tone(784, 0.18, 0.2, 'triangle', 0.2); },
    coin() { tone(988, 0, 0.1, 'square', 0.08); tone(1319, 0.08, 0.18, 'square', 0.08); },
    error() { tone(160, 0, 0.18, 'sawtooth', 0.1); },
    dayEnd() { tone(392, 0, 0.14, 'triangle', 0.16); tone(494, 0.12, 0.14, 'triangle', 0.16); tone(587, 0.24, 0.22, 'triangle', 0.16); },
    win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.25, 'triangle', 0.2)); },
  };
}
