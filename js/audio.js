// Youssef Music Academy - Web Audio API Polyphonic Piano & UI Sound Engine

class MusicAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;

    // Check preference
    const saved = localStorage.getItem('youssef_academy_sound_enabled');
    if (saved !== null) {
      this.soundEnabled = saved === 'true';
    }

    // Standard Note Frequencies (C3 to C6)
    this.noteFrequencies = {
      'C3': 130.81, 'C#3': 138.59, 'Db3': 138.59, 'D3': 146.83, 'D#3': 155.56, 'Eb3': 155.56,
      'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'Gb3': 185.00, 'G3': 196.00, 'G#3': 207.65,
      'Ab3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'Bb3': 233.08, 'B3': 246.94,
      
      'C4': 261.63, 'C#4': 277.18, 'Db4': 277.18, 'D4': 293.66, 'D#4': 311.13, 'Eb4': 311.13,
      'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'Gb4': 369.99, 'G4': 392.00, 'G#4': 415.30,
      'Ab4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'Bb4': 466.16, 'B4': 493.88,

      'C5': 523.25, 'C#5': 554.37, 'Db5': 554.37, 'D5': 587.33, 'D#5': 622.25, 'Eb5': 622.25,
      'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'Gb5': 739.99, 'G5': 783.99, 'G#5': 830.61,
      'Ab5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'Bb5': 932.33, 'B5': 987.77, 'C6': 1046.50
    };
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (AudioCtxClass) {
        this.audioCtx = new AudioCtxClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  toggleSound() {
    this.soundEnabled = !this.soundEnabled;
    localStorage.setItem('youssef_academy_sound_enabled', this.soundEnabled.toString());
    return this.soundEnabled;
  }

  isSoundEnabled() {
    return this.soundEnabled;
  }

  // --- Piano Note Synthesizer ---
  playPianoNote(noteName, duration = 1.2) {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    const freq = this.noteFrequencies[noteName];
    if (!freq) return;

    try {
      const now = this.audioCtx.currentTime;

      // Primary tone: Warm triangle
      const osc1 = this.audioCtx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, now);

      // Secondary harmonic: Bell-like sine for piano hammer strike
      const osc2 = this.audioCtx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, now);

      // Lowpass filter to emulate piano wooden soundboard
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 4.5, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);

      // Gain Envelope
      const gainNode = this.audioCtx.createGain();
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.25, now + 0.015); // Fast piano attack
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration); // Natural decay

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn('Piano audio play error:', e);
    }
  }

  // Play a full chord with staggered arpeggiated feel or simultaneous harmony
  playPianoChord(notesArray, isArpeggio = true) {
    if (!this.soundEnabled || !Array.isArray(notesArray)) return;
    this.initContext();
    if (!this.audioCtx) return;

    notesArray.forEach((note, index) => {
      const delay = isArpeggio ? index * 120 : 0;
      setTimeout(() => {
        this.playPianoNote(note, 2.0);
      }, delay);
    });
  }

  // --- UI Sound Effects ---
  playClick() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {}
  }

  playSuccess() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const chord = ['C4', 'E4', 'G4', 'C5'];
      chord.forEach((note, i) => {
        setTimeout(() => this.playPianoNote(note, 1.4), i * 90);
      });
    } catch (e) {}
  }

  playFanfare() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const notes = ['G4', 'C5', 'E5', 'G5'];
      notes.forEach((note, i) => {
        setTimeout(() => this.playPianoNote(note, 1.8), i * 110);
      });
    } catch (e) {}
  }

  playError() {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.25);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {}
  }

  // --- Metronome Tick Synthesizer ---
  playMetronomeTick(isAccent = false) {
    if (!this.soundEnabled) return;
    this.initContext();
    if (!this.audioCtx) return;

    try {
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      // High pitch woodblock click for accent, medium click for normal ticks
      osc.type = isAccent ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(isAccent ? 1200 : 800, now);
      osc.frequency.exponentialRampToValueAtTime(isAccent ? 350 : 250, now + 0.035);

      gain.gain.setValueAtTime(isAccent ? 0.35 : 0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.035);
    } catch (e) {
      console.warn('Metronome audio error:', e);
    }
  }
}

window.musicAudio = new MusicAudioEngine();
