export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
  }

  unlock() {
    if (this.unlocked || this.muted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      if (!this.ctx) this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.unlocked = true;
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freqStart, freqEnd, duration, type = 'triangle', gainPeak = 0.12) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(35, freqEnd), now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, filterFreq = 900, gainPeak = 0.09) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const len = Math.max(128, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(gainPeak, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
  }

  chop() {
    this.playTone(170, 75, 0.09, 'square', 0.08);
    this.playNoise(0.07, 650, 0.07);
  }

  mine() {
    this.playTone(820, 440, 0.11, 'triangle', 0.09);
    this.playTone(1240, 960, 0.08, 'sine', 0.05);
  }

  pickup() {
    this.playTone(460, 740, 0.09, 'sine', 0.08);
  }

  hitEnemy() {
    this.playTone(210, 62, 0.11, 'sawtooth', 0.11);
    this.playNoise(0.08, 1200, 0.08);
  }

  hitPlayer() {
    this.playTone(135, 48, 0.19, 'sawtooth', 0.14);
  }

  shoot() {
    this.playTone(540, 190, 0.12, 'triangle', 0.08);
  }

  build() {
    this.playTone(260, 390, 0.12, 'triangle', 0.1);
    this.playNoise(0.08, 420, 0.06);
  }

  craft() {
    this.playTone(390, 520, 0.09, 'sine', 0.09);
    setTimeout(() => this.playTone(520, 780, 0.12, 'triangle', 0.09), 55);
  }

  duskHorn() {
    this.playTone(138, 128, 0.55, 'sawtooth', 0.11);
    this.playTone(207, 196, 0.55, 'triangle', 0.08);
  }

  bossRoar() {
    this.playTone(95, 45, 0.65, 'sawtooth', 0.15);
    this.playNoise(0.45, 320, 0.12);
  }
}
