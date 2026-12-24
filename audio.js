// Audio & Haptics Engine basato su Web Audio API (zero file esterni, 100% offline)

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.15) {
    if (!this.enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio error", e);
    }
  }

  vibrate(pattern = 30) {
    if (navigator.vibrate) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {}
    }
  }

  // Tocco di tasti e bottoni
  tap() {
    this.playTone(600, 'sine', 0.05, 0.08);
    this.vibrate(15);
  }

  // Rivelazione Ruolo
  reveal() {
    this.playTone(300, 'sawtooth', 0.15, 0.1);
    setTimeout(() => this.playTone(520, 'sine', 0.25, 0.15), 100);
    this.vibrate([30, 40, 50]);
  }

  // Timer Tick normale
  tick() {
    this.playTone(800, 'triangle', 0.03, 0.05);
  }

  // Timer Tick urgente (ultimi 10 secondi)
  tickUrgent() {
    this.playTone(1100, 'square', 0.08, 0.12);
    this.vibrate(25);
  }

  // Tempo Scaduto
  timeUp() {
    this.playTone(400, 'sawtooth', 0.2, 0.2);
    setTimeout(() => this.playTone(250, 'sawtooth', 0.4, 0.2), 150);
    this.vibrate([100, 50, 150]);
  }

  // Scelta Corretta (Punto Leali)
  success() {
    this.playTone(440, 'sine', 0.1, 0.15);
    setTimeout(() => this.playTone(554.37, 'sine', 0.1, 0.15), 100);
    setTimeout(() => this.playTone(659.25, 'sine', 0.25, 0.2), 200);
    this.vibrate([40, 30, 80]);
  }

  // Errore / Sabotaggio (Punto Infiltrati)
  fail() {
    this.playTone(220, 'sawtooth', 0.18, 0.2);
    setTimeout(() => this.playTone(180, 'sawtooth', 0.3, 0.25), 150);
    this.vibrate([100, 80, 120]);
  }

  // Vittoria Finale
  victory() {
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'triangle', 0.25, 0.2), idx * 120);
    });
    this.vibrate([50, 50, 50, 50, 150]);
  }

  // Briefing Cinematic Slide Switch
  briefingTransition() {
    this.playTone(350, 'sine', 0.08, 0.1);
    setTimeout(() => this.playTone(700, 'sine', 0.15, 0.12), 60);
    this.vibrate(20);
  }
}

export const soundFX = new SoundFX();
