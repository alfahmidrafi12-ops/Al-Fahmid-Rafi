import {
  AUDIO_START_VOICE_B64,
  AUDIO_CRASH_VOICE_B64,
  AUDIO_CAUGHT_VOICE_B64,
} from './audioData';
import {
  AUDIO_DRIVING_MILON_B64,
  AUDIO_CRASH_RAG_B64,
  AUDIO_DANGER_DEW_B64,
  AUDIO_CAUGHT_VUL_B64,
  AUDIO_SELECT_GX_B64,
  AUDIO_DIPJOL_B64,
  AUDIO_HISAB_BUJHONA_B64,
} from './newAudioData';
import { dhakaRadio, DhakaRadioStationId } from './dhakaRadio';

function base64ToArrayBuffer(dataUri: string): ArrayBuffer {
  const base64 = dataUri.split(',')[1] || dataUri;
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

class SoundEngine {
  public ctx: AudioContext | null = null;
  private muted = false;
  private buffers: Record<string, AudioBuffer | null> = {
    startVoice: null,
    crashVoice: null,
    caughtVoice: null,
    drivingMilon: null,
    dangerDew: null,
    selectGx: null,
    dipjol: null,
    hisabBujhona: null,
  };
  private audioElements: Record<string, HTMLAudioElement | null> = {
    startVoice: null,
    crashVoice: null,
    caughtVoice: null,
    drivingMilon: null,
    dangerDew: null,
    selectGx: null,
    dipjol: null,
    hisabBujhona: null,
  };
  private lastCrashVoiceTime = 0;
  private lastDrivingVoiceTime = 0;
  private lastDangerDewTime = 0;
  private lastDipjolTime = 0;
  private hasPlayedSelectVoice = false;
  private isUnlocked = false;
  private rainGainNode: GainNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.preloadAllAudio();
      this.attachGlobalUnlocker();
    }
  }

  public init(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      dhakaRadio.attachContext(this.ctx);
    }
    this.decodePendingBuffers();
  }

  private attachGlobalUnlocker(): void {
    const unlock = () => {
      this.init();
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().then(() => {
          this.isUnlocked = true;
          this.decodePendingBuffers();
        }).catch(() => {});
      } else if (this.ctx && this.ctx.state === 'running') {
        this.isUnlocked = true;
        this.decodePendingBuffers();
      }
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    window.addEventListener('touchstart', unlock, { passive: true });
    window.addEventListener('click', unlock, { passive: true });
  }

  private preloadAllAudio(): void {
    const soundDataMap: Record<string, string> = {
      startVoice: AUDIO_START_VOICE_B64,
      crashVoice: AUDIO_CRASH_RAG_B64,
      caughtVoice: AUDIO_CAUGHT_VUL_B64,
      drivingMilon: AUDIO_DRIVING_MILON_B64,
      dangerDew: AUDIO_DANGER_DEW_B64,
      selectGx: AUDIO_SELECT_GX_B64,
      dipjol: AUDIO_DIPJOL_B64,
      hisabBujhona: AUDIO_HISAB_BUJHONA_B64,
    };

    // 1. Instant HTML5 Audio instances from inlined Base64 (zero network fetch!)
    Object.entries(soundDataMap).forEach(([key, b64]) => {
      try {
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = b64;
        audio.load();
        this.audioElements[key] = audio;
      } catch {}
    });

    // 2. Schedule Web Audio decode in memory
    this.decodePendingBuffers();
  }

  private decodePendingBuffers(): void {
    if (!this.ctx) return;
    const soundDataMap: Record<string, string> = {
      startVoice: AUDIO_START_VOICE_B64,
      crashVoice: AUDIO_CRASH_RAG_B64,
      caughtVoice: AUDIO_CAUGHT_VUL_B64,
      drivingMilon: AUDIO_DRIVING_MILON_B64,
      dangerDew: AUDIO_DANGER_DEW_B64,
      selectGx: AUDIO_SELECT_GX_B64,
      dipjol: AUDIO_DIPJOL_B64,
      hisabBujhona: AUDIO_HISAB_BUJHONA_B64,
    };

    Object.entries(soundDataMap).forEach(([key, b64]) => {
      if (this.buffers[key] || !this.ctx) return;
      try {
        const arrayBuf = base64ToArrayBuffer(b64);
        this.ctx.decodeAudioData(
          arrayBuf,
          (decoded) => {
            this.buffers[key] = decoded;
          },
          () => {
            // Fallback to HTML5 audio element
          }
        );
      } catch {}
    });
  }

  private activeSources: Record<string, AudioBufferSourceNode | null> = {
    startVoice: null,
    crashVoice: null,
    caughtVoice: null,
    drivingMilon: null,
    dangerDew: null,
    selectGx: null,
    dipjol: null,
    hisabBujhona: null,
  };

  private playBufferOrElement(key: string, volume = 1.0): void {
    if (this.muted) return;
    this.init();
    dhakaRadio.duck(2400);

    // 1. Play with Web Audio if decoded buffer is available
    let playedWithWebAudio = false;
    if (this.ctx && this.buffers[key]) {
      try {
        if (this.activeSources[key]) {
          try {
            this.activeSources[key]?.stop();
          } catch {}
          this.activeSources[key] = null;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = this.buffers[key];
        const gainNode = this.ctx.createGain();
        const boost = 1.35;
        gainNode.gain.setValueAtTime(Math.min(2.0, volume * boost), this.ctx.currentTime);
        source.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        source.start(0);
        this.activeSources[key] = source;
        source.onended = () => {
          if (this.activeSources[key] === source) {
            this.activeSources[key] = null;
          }
        };
        playedWithWebAudio = true;
      } catch {
        playedWithWebAudio = false;
      }
    }

    // 2. Play with HTMLAudioElement (ensures sound plays in all scenarios)
    const el = this.audioElements[key];
    if (el) {
      try {
        el.volume = volume;
        el.currentTime = 0;
        const playPromise = el.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      } catch {}
    }
  }


  public setMuted(muted: boolean): void {
    this.muted = muted;
    dhakaRadio.setMuted(muted);
    if (muted) {
      Object.keys(this.activeSources).forEach((k) => {
        if (this.activeSources[k]) {
          try {
            this.activeSources[k]?.stop();
          } catch {}
          this.activeSources[k] = null;
        }
      });
      Object.values(this.audioElements).forEach((el) => {
        if (el) {
          el.pause();
          el.currentTime = 0;
        }
      });
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (this.ambientGainNode && this.ctx) {
        this.ambientGainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      }
      if (this.rainGainNode && this.ctx) {
        this.rainGainNode.gain.setValueAtTime(0, this.ctx.currentTime);
      }
    } else {
      if (this.ambientGainNode && this.ctx) {
        this.ambientGainNode.gain.setValueAtTime(0.18, this.ctx.currentTime);
      }
      if (this.rainGainNode && this.ctx) {
        this.rainGainNode.gain.setValueAtTime(0.24, this.ctx.currentTime);
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Plays "গরীবেরা ভালো আছো?" at game start */
  public playGameStartVoice(): void {
    this.playBufferOrElement('startVoice', 1.0);
  }

  /** Plays "এই তোমরা কেমন আছো - হেলিকপ্টার মিলন" while cruising/driving on the road */
  public playDrivingMilonVoice(): void {
    const now = Date.now();
    if (now - this.lastDrivingVoiceTime < 16000) return;
    this.lastDrivingVoiceTime = now;
    this.playBufferOrElement('drivingMilon', 0.95);
  }

  /** Plays "রাগ করলা?" on collisions with vehicles, stalls, or road barriers */
  public playCrashVoice(): void {
    const now = Date.now();
    if (now - this.lastCrashVoiceTime < 1200) return;
    this.lastCrashVoiceTime = now;
    this.playBufferOrElement('crashVoice', 1.0);
  }

  public playCrashRagVoice(): void {
    this.playCrashVoice();
  }

  /** Plays "মাউন্টেন ডিউ ভাইয়ের গলা মারি" before being caught by the mob */
  public playDangerDewVoice(): void {
    const now = Date.now();
    if (now - this.lastDangerDewTime < 9000) return;
    this.lastDangerDewTime = now;
    this.playBufferOrElement('dangerDew', 1.0);
  }

  /** Plays "আমার ভুল হয়েছে ক্ষমা করে দেন" when caught by crowd / Game Over */
  public playCaughtVoice(): void {
    this.playBufferOrElement('caughtVoice', 1.0);
  }

  public playCaughtVulVoice(): void {
    this.playCaughtVoice();
  }

  /** Plays "হিসাব বোঝ না?" during player selection - plays once ("ek bari cholbe") */
  public playSelectGxVoice(force = false): void {
    if (this.hasPlayedSelectVoice && !force) return;
    this.hasPlayedSelectVoice = true;
    this.playBufferOrElement('hisabBujhona', 1.0);
  }

  public playHisabBujhonaVoice(force = false): void {
    this.playSelectGxVoice(force);
  }

  /** Reset selection voice flag when returning to character menu */
  public resetSelectVoiceFlag(): void {
    this.hasPlayedSelectVoice = false;
  }

  /** Synthesized continuous Dhaka monsoon rain audio */
  public startRainSound(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    if (this.rainSource) return;

    try {
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = (Math.random() * 2 - 1) * 0.42;
      }

      const whiteNoise = this.ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.24, this.ctx.currentTime + 1.2);

      whiteNoise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      whiteNoise.start();

      this.rainSource = whiteNoise;
      this.rainGainNode = gain;
    } catch {}
  }

  public stopRainSound(): void {
    if (this.rainGainNode && this.ctx) {
      try {
        this.rainGainNode.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.8);
        setTimeout(() => {
          try {
            this.rainSource?.stop();
          } catch {}
          this.rainSource = null;
          this.rainGainNode = null;
        }, 900);
      } catch {
        this.rainSource = null;
        this.rainGainNode = null;
      }
    }
  }

  /** Deep rumble of Dhaka monsoon thunder */
  public playThunder(): void {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.exponentialRampToValueAtTime(32, now + 1.6);

      gain.gain.setValueAtTime(0.38, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 1.85);
    } catch {}
  }

  /** Plays "দিপজল" when hitting pedestrians/mobs and after vehicle start */
  public playDipjolVoice(): void {
    const now = Date.now();
    if (now - this.lastDipjolTime < 1300) return;
    this.lastDipjolTime = now;
    this.playBufferOrElement('dipjol', 1.0);
  }

  /** Stop caught audio on restart or return to menu */
  public stopCaughtVoice(): void {
    if (this.activeSources['caughtVoice']) {
      try {
        this.activeSources['caughtVoice']?.stop();
      } catch {}
      this.activeSources['caughtVoice'] = null;
    }
    const el = this.audioElements['caughtVoice'];
    if (el) {
      try {
        el.pause();
        el.currentTime = 0;
      } catch {}
    }
  }

  /** Authentic twin-ring metallic Bangladeshi rickshaw bell ("Kring-Kring!") */
  public playBell(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const ringStrike = (offset: number, baseFreq: number) => {
      if (!this.ctx) return;
      const t = now + offset;
      const freqs = [baseFreq, baseFreq * 2.01, baseFreq * 3.02, baseFreq * 4.2];
      freqs.forEach((f, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.97, t + 0.38);

        const amp = idx === 0 ? 0.32 : 0.14 / idx;
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(amp, t + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.42);
      });
    };

    ringStrike(0, 1720);
    ringStrike(0.12, 1860);
  }

  /** Dhaka Bus / Traffic Hydraulic Horn ("Pään-Pään!") */
  public playTrafficHorn(isBus = false): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const baseFreq = isBus ? 230 : 380;
    const duration = isBus ? 0.32 : 0.18;

    [baseFreq, baseFreq * 1.25].forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.98, now + duration);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isBus ? 900 : 1600, now);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    });
  }

  /**
   * Authentic Bangladeshi Truck Deep Hydraulic Air Horn (হাইড্রলিক ভেঁপু হর্ন)
   */
  public playTruckAirHorn(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const duration = 0.42;

    [175, 220].forEach((f) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.99, now + duration);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, now);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    });
  }

  /** Vegetable Stall smash squish & wood crack! */
  public playVeggieSmash(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.3);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.4);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.linearRampToValueAtTime(180, now + 0.28);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);

    [240, 180, 120].forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + i * 0.04;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.4, t + 0.15);
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  }

  /** Stall wood/tin crash + cash chime */
  public playSmash(combo: number): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.26);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, 1.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.38, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);
    noise.start(now);

    const pitchBoost = Math.min(combo - 1, 8) * 50;
    const notes = [659.25 + pitchBoost, 880 + pitchBoost, 1318.51 + pitchBoost];
    notes.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + 0.03 + i * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  /** Wanted whistle / siren */
  public playWantedUp(level: number): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    const base = 480 + level * 60;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.linearRampToValueAtTime(base * 1.5, now + 0.16);
    osc.frequency.linearRampToValueAtTime(base * 1.1, now + 0.3);
    osc.frequency.linearRampToValueAtTime(base * 1.7, now + 0.48);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.54);
  }

  /** Authentic Dhaka Traffic Police Pea-Whistle ("ট্রাফিক পুলিশের বাঁশি - টিঁইইট টিঁইইট!") */
  public playTrafficWhistle(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    // Two quick bursts of traffic whistle
    [0, 0.22].forEach((offset) => {
      if (!this.ctx) return;
      const t = now + offset;
      const duration = 0.16;

      // Dual tones of metal pea whistle
      [2480, 2820].forEach((freq) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const tremolo = this.ctx.createOscillator();
        const tremoloGain = this.ctx.createGain();
        const gain = this.ctx.createGain();

        // 28 Hz rapid flutter of pea in whistle
        tremolo.frequency.setValueAtTime(28, t);
        tremoloGain.gain.setValueAtTime(140, t);
        tremolo.connect(tremoloGain);
        tremoloGain.connect(osc.frequency);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);

        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.25, t + 0.02);
        gain.gain.setValueAtTime(0.24, t + duration - 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        tremolo.start(t);
        osc.start(t);
        tremolo.stop(t + duration);
        osc.stop(t + duration);
      });
    });
  }

  /** Traffic signal compliance reward chime ("সিগন্যাল মেনে চলায় রিওয়ার্ড চিম") */
  public playTrafficComplianceChime(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.06;

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Pickup SFX */
  public playPickup(kind: 'heal' | 'turbo'): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const freqs =
      kind === 'heal' ? [523.25, 659.25, 783.99, 1046.5] : [349.23, 440, 698.46, 880, 1396.91];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.045;
      osc.type = kind === 'heal' ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.24);
    });
  }

  /** Collision impact thud */
  public playHit(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.22);

    gain.gain.setValueAtTime(0.38, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  /** Game over descending chords */
  public playGameOver(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const notes = [440, 392, 349.23, 293.66, 220];
    notes.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.14;
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, t);

      gain.gain.setValueAtTime(0.2, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }

  /** Animated Street Food Cart Audio Reaction ("ফুচকা-চানাচুর-সিঙ্গারা-চায়ের ডাক") */
  public playVendorCall(kind: 'fuchka' | 'chanachur' | 'singara' | 'kettle_cha'): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    if (kind === 'fuchka') {
      // Crisp clay-plate & brass bowl chime ("টুং-টাং!")
      [980, 1318.5, 1660].forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + i * 0.065;
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    } else if (kind === 'chanachur') {
      // Rhythmic tin-can & spoon rattle ("ঠুন-ঠুন-ঠুন!")
      [0, 0.09, 0.18].forEach((off, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const t = now + off;
        osc.type = 'square';
        osc.frequency.setValueAtTime(i % 2 === 0 ? 1120 : 1480, t);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600, t);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.085);
      });
    } else if (kind === 'singara') {
      // Warm oil sizzle + vendor call bell
      const bufSize = Math.floor(this.ctx.sampleRate * 0.26);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.2);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'highpass';
      bp.frequency.setValueAtTime(2400, now);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      noise.connect(bp);
      bp.connect(ng);
      ng.connect(this.ctx.destination);
      noise.start(now);

      const chime = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(740, now + 0.04);
      chime.frequency.exponentialRampToValueAtTime(988, now + 0.22);
      cg.gain.setValueAtTime(0.14, now + 0.04);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      chime.connect(cg);
      cg.connect(this.ctx.destination);
      chime.start(now + 0.04);
      chime.stop(now + 0.3);
    } else {
      // Kettle Cha steam whistle + ceramic cup clink
      const whistle = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(1420, now);
      whistle.frequency.linearRampToValueAtTime(1760, now + 0.16);
      whistle.frequency.linearRampToValueAtTime(1640, now + 0.32);
      wg.gain.setValueAtTime(0.001, now);
      wg.gain.linearRampToValueAtTime(0.13, now + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      whistle.connect(wg);
      wg.connect(this.ctx.destination);
      whistle.start(now);
      whistle.stop(now + 0.36);

      const clink = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      clink.type = 'triangle';
      clink.frequency.setValueAtTime(2240, now + 0.12);
      cg.gain.setValueAtTime(0.11, now + 0.12);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      clink.connect(cg);
      cg.connect(this.ctx.destination);
      clink.start(now + 0.12);
      clink.stop(now + 0.25);
    }
  }

  /** Metallic crunch + snapping spoke twang when player rickshaw breaks apart at 0 HP */
  public playRickshawShatter(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const bufSize = Math.floor(this.ctx.sampleRate * 0.48);
    const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.35);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(880, now);
    filter.frequency.exponentialRampToValueAtTime(260, now + 0.45);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.48, now);
    nGain.gain.exponentialRampToValueAtTime(0.005, now + 0.46);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);

    // Metallic wheel-spoke snap + frame crunch impacts
    [195, 540, 1180].forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const t = now + idx * 0.055;
      osc.type = idx === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.34, t + 0.32);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  private lastChainScreamTime = 0;

  /** Authentic synthesized Bangla female distress shriek + startled crowd whistle for chain snatching */
  public playChainSnatchScream(): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const nowMs = Date.now();
    if (nowMs - this.lastChainScreamTime < 4500) return;
    this.lastChainScreamTime = nowMs;

    const now = this.ctx.currentTime;
    const crySegments: Array<[number, number, number, number]> = [
      [0.0, 0.24, 620, 890],
      [0.27, 0.34, 860, 560],
      [0.66, 0.28, 720, 940],
    ];
    for (const [offset, dur, fStart, fEnd] of crySegments) {
      const t = now + offset;
      const carrier = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibGain = this.ctx.createGain();
      const formant = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();

      carrier.type = 'sawtooth';
      carrier.frequency.setValueAtTime(fStart, t);
      carrier.frequency.linearRampToValueAtTime(fEnd, t + dur * 0.65);
      carrier.frequency.exponentialRampToValueAtTime(fStart * 0.85, t + dur);

      vib.type = 'sine';
      vib.frequency.setValueAtTime(14, t);
      vibGain.gain.setValueAtTime(28, t);
      vib.connect(vibGain);
      vibGain.connect(carrier.frequency);

      formant.type = 'bandpass';
      formant.frequency.setValueAtTime(1450, t);
      formant.Q.setValueAtTime(2.6, t);

      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.18, t + 0.035);
      g.gain.exponentialRampToValueAtTime(0.002, t + dur);

      carrier.connect(formant);
      formant.connect(g);
      g.connect(this.ctx.destination);

      carrier.start(t);
      vib.start(t);
      carrier.stop(t + dur + 0.02);
      vib.stop(t + dur + 0.02);
    }

    const w = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    w.type = 'sine';
    w.frequency.setValueAtTime(2350, now + 0.48);
    w.frequency.linearRampToValueAtTime(2650, now + 0.62);
    wg.gain.setValueAtTime(0.001, now + 0.48);
    wg.gain.linearRampToValueAtTime(0.06, now + 0.51);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    w.connect(wg);
    wg.connect(this.ctx.destination);
    w.start(now + 0.48);
    w.stop(now + 0.74);
  }

  private lastProtestChantTime = 0;

  /**
   * Energetic Dhaka street rally bullhorn megaphone + 60-person opposing crowd chants:
   * - Faction A: "জয় বাংলা! শেখ হাসিনা আসবে!"
   * - Faction B: "শেখ হাসিনা আসবে না!"
   */
  public playProtestChant(
    sloganIndex = 0,
    volumeScale = 1.0,
    stage: 'standoff' | 'clash' = 'standoff'
  ): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const nowMs = Date.now();
    if (nowMs - this.lastProtestChantTime < 2600) return;
    this.lastProtestChantTime = nowMs;

    const vScale = Math.max(0.22, Math.min(1.0, volumeScale));
    dhakaRadio.duck(2200);

    const isFactionB = Math.abs(sloganIndex) % 2 === 1;

    // 1. Crisp Bengali Web Speech alternating between opposing sides ("আসবে!" vs "আসবে না!")
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const voices = window.speechSynthesis.getVoices();
        const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
        if (bnVoice && !window.speechSynthesis.speaking) {
          const phrase =
            stage === 'clash'
              ? isFactionB
                ? 'শেখ হাসিনা আসবে না! ধর ধর!'
                : 'জয় বাংলা! শেখ হাসিনা আসবে!'
              : isFactionB
                ? 'শেখ হাসিনা আসবে না! আসবে না!'
                : 'জয় বাংলা! শেখ হাসিনা আসবে!';
          const utter = new SpeechSynthesisUtterance(phrase);
          utter.voice = bnVoice;
          utter.lang = bnVoice.lang;
          utter.rate = stage === 'clash' ? 1.24 : 1.1;
          utter.pitch = isFactionB ? 0.96 : 1.16;
          utter.volume = 0.9 * vScale;
          window.speechSynthesis.speak(utter);
        }
      } catch {}
    }

    const now = this.ctx.currentTime;

    // 2. Hand-held Bullhorn Mic Switch Click
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(isFactionB ? 1650 : 1980, now);
    clickOsc.frequency.exponentialRampToValueAtTime(720, now + 0.045);
    clickGain.gain.setValueAtTime(0.05 * vScale, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clickOsc.connect(clickGain);
    clickGain.connect(this.ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.055);

    // 3. Call-and-Response Leader Megaphone + 6-Voice Crowd Roar
    const syllables: Array<[number, number, number, boolean]> = isFactionB
      ? [
          // Faction B lower/defiant cadence: "শেখ হা-সি-না আস-বে না!"
          [0.06, 0.14, 240, false],
          [0.22, 0.14, 270, false],
          [0.38, 0.16, 295, false],
          [0.58, 0.24, 340, true],
          [0.86, 0.22, 310, true],
          [1.14, 0.44, 260, true],
        ]
      : [
          // Faction A rising cadence: "জ—য় বাং—লা! আস—বে!"
          [0.06, 0.16, 305, false],
          [0.24, 0.24, 365, false],
          [0.54, 0.34, 430, true],
          [0.94, 0.20, 325, true],
          [1.18, 0.44, 455, true],
        ];

    for (const [off, dur, baseFreq, isCrowd] of syllables) {
      const t = now + off;
      const voices = isCrowd
        ? [
            baseFreq * 0.78,
            baseFreq * 0.90,
            baseFreq,
            baseFreq * 1.09,
            baseFreq * 1.21,
            baseFreq * 1.35,
          ]
        : [baseFreq, baseFreq * 1.48];

      for (let vi = 0; vi < voices.length; vi++) {
        const freq = voices[vi];
        const osc = this.ctx.createOscillator();
        const bp = this.ctx.createBiquadFilter();
        const g = this.ctx.createGain();

        osc.type = isCrowd ? 'sawtooth' : vi === 0 ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.linearRampToValueAtTime(freq * (isFactionB ? 0.96 : 1.08), t + dur * 0.55);

        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(isCrowd ? 920 + vi * 70 : isFactionB ? 1320 : 1520, t);
        bp.Q.setValueAtTime(isCrowd ? 1.45 : 3.0, t);

        const peak = (isCrowd ? 0.036 : vi === 0 ? 0.08 : 0.035) * vScale;
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(peak, t + 0.028);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);

        osc.connect(bp);
        bp.connect(g);
        g.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      }

      if (isCrowd) {
        const drum = this.ctx.createOscillator();
        const dg = this.ctx.createGain();
        drum.type = 'sine';
        drum.frequency.setValueAtTime(118, t);
        drum.frequency.exponentialRampToValueAtTime(52, t + 0.14);
        dg.gain.setValueAtTime(0.11 * vScale, t);
        dg.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
        drum.connect(dg);
        dg.connect(this.ctx.destination);
        drum.start(t);
        drum.stop(t + 0.17);

        const bufLen = Math.floor(this.ctx.sampleRate * dur);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
          const env = Math.sin((i / bufLen) * Math.PI);
          ch[i] = (Math.random() * 2 - 1) * env * 0.48;
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.setValueAtTime(1120, t);
        hp.Q.setValueAtTime(1.1, t);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.085 * vScale, t);
        ng.gain.exponentialRampToValueAtTime(0.002, t + dur);
        src.connect(hp);
        hp.connect(ng);
        ng.connect(this.ctx.destination);
        src.start(t);
      }
    }
  }

  private lastProtestClashSound = 0;

  /**
   * Authentic Dhaka street brawl ("ঠুস-ঠাস মারামারি") audio:
   * - Crisp skin/cloth slap cracks ("ঠাস!") paired with deep punch chest thuds ("ঠুস!")
   * - Sharp bamboo lathi clacks ("খটাস!"), brick/pavement shatter, whistles & Bengali shouts
   */
  public playProtestClashSound(volumeScale = 1.0): void {
    this.init();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const nowMs = Date.now();
    if (nowMs - this.lastProtestClashSound < 1050) return;
    this.lastProtestClashSound = nowMs;

    const vScale = Math.max(0.25, Math.min(1.0, volumeScale));
    const now = this.ctx.currentTime;

    // 1. Crisp Slap Crack + Heavy Body Punch ("ঠুস-ঠাস!") rapid exchange
    const punchOffsets = [0.0, 0.13, 0.29, 0.41, 0.62, 0.76, 0.94];
    punchOffsets.forEach((off, idx) => {
      if (!this.ctx) return;
      const t = now + off;

      // Body thud ("ঠুস!")
      const thud = this.ctx.createOscillator();
      const thudGain = this.ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(165 + (idx % 3) * 24, t);
      thud.frequency.exponentialRampToValueAtTime(42, t + 0.085);
      thudGain.gain.setValueAtTime(0.2 * vScale, t);
      thudGain.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      thud.connect(thudGain);
      thudGain.connect(this.ctx.destination);
      thud.start(t);
      thud.stop(t + 0.1);

      // Sharp slap/cloth snap transient ("ঠাস!")
      const snapLen = Math.floor(this.ctx.sampleRate * 0.036);
      const snapBuf = this.ctx.createBuffer(1, snapLen, this.ctx.sampleRate);
      const sd = snapBuf.getChannelData(0);
      for (let i = 0; i < snapLen; i++) {
        sd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / snapLen, 2.2);
      }
      const snapSrc = this.ctx.createBufferSource();
      snapSrc.buffer = snapBuf;
      const snapBp = this.ctx.createBiquadFilter();
      snapBp.type = 'bandpass';
      snapBp.frequency.setValueAtTime(1550 + (idx % 3) * 340, t);
      snapBp.Q.setValueAtTime(1.5, t);
      const snapGain = this.ctx.createGain();
      snapGain.gain.setValueAtTime(0.26 * vScale, t);
      snapGain.gain.exponentialRampToValueAtTime(0.002, t + 0.035);
      snapSrc.connect(snapBp);
      snapBp.connect(snapGain);
      snapGain.connect(this.ctx.destination);
      snapSrc.start(t);
    });

    // 2. Bamboo Stick / Lathi Clacks ("বাঁশের লাঠির বাড়ি খটাস!")
    [0.08, 0.36, 0.69, 0.88].forEach((off, idx) => {
      if (!this.ctx) return;
      const t = now + off;
      const wood = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      wood.type = 'square';
      wood.frequency.setValueAtTime(620 + idx * 75, t);
      wood.frequency.exponentialRampToValueAtTime(240, t + 0.055);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(980, t);
      bp.Q.setValueAtTime(3.2, t);
      wg.gain.setValueAtTime(0.11 * vScale, t);
      wg.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      wood.connect(bp);
      bp.connect(wg);
      wg.connect(this.ctx.destination);
      wood.start(t);
      wood.stop(t + 0.075);
    });

    // 3. Panicked Crowd / Police Whistle Trill
    [0.2, 0.84].forEach((off) => {
      if (!this.ctx) return;
      const t = now + off;
      const w = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      w.type = 'sine';
      w.frequency.setValueAtTime(2480, t);
      w.frequency.linearRampToValueAtTime(2840, t + 0.1);
      w.frequency.linearRampToValueAtTime(2420, t + 0.22);
      wg.gain.setValueAtTime(0.001, t);
      wg.gain.linearRampToValueAtTime(0.055 * vScale, t + 0.025);
      wg.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      w.connect(wg);
      wg.connect(this.ctx.destination);
      w.start(t);
      w.stop(t + 0.26);
    });

    // 4. Chaotic Multi-Person Shouting Bed + Brick Clatter
    const dur = 1.1;
    const bufLen = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env * 0.62;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.Q.setValueAtTime(1.1, now);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.16 * vScale, now);
    ng.gain.exponentialRampToValueAtTime(0.004, now + dur);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.ctx.destination);
    src.start(now);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        const voices = window.speechSynthesis.getVoices();
        const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
        if (bnVoice && !window.speechSynthesis.speaking) {
          const cries = ['ধর ধর! মার শালাদের!', 'ঐ দে ইট! হঠা ওদের!', 'পালা পালা! মারামারি লেগে গেছে!'];
          const utter = new SpeechSynthesisUtterance(cries[Math.floor(Math.random() * cries.length)]);
          utter.voice = bnVoice;
          utter.lang = bnVoice.lang;
          utter.rate = 1.28;
          utter.pitch = 1.12;
          utter.volume = 0.9 * vScale;
          window.speechSynthesis.speak(utter);
        }
      } catch {}
    }
  }

  /* -------------------------------------------------------------
   * DHAKA CITY AMBIENCE & DHAKA FM / RADIO SYSTEM
   * ------------------------------------------------------------- */
  private ambientStreetTimerId: number | null = null;
  private ambientNoiseSource: AudioBufferSourceNode | null = null;
  private ambientGainNode: GainNode | null = null;
  private ambientHumOsc: OscillatorNode | null = null;

  /** Subtle distant Dhaka street audio cue (soft faraway bell chime or muffled traffic horn) */
  private playDistantCityCue(): void {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    try {
      const now = this.ctx.currentTime;
      const isBell = Math.random() > 0.45;
      if (isBell) {
        [0, 0.14].forEach((offset, idx) => {
          if (!this.ctx) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t = now + offset;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(idx === 0 ? 1560 : 1680, t);
          gain.gain.setValueAtTime(0.001, t);
          gain.gain.linearRampToValueAtTime(0.035, t + 0.01);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(t);
          osc.stop(t + 0.27);
        });
      } else {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240 + Math.random() * 90, now);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.038, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.24);
      }
    } catch {}
  }

  /** Starts the authentic Dhaka street ambience + Dhaka FM Radio background system */
  public startAmbience(): void {
    this.init();
    if (!this.ctx || this.muted) return;

    dhakaRadio.setDrivingActive(true);
    if (this.ambientGainNode) return;

    try {
      // 1. Ambient low-frequency city traffic drone (pink/brown noise filtered)
      const bufferSize = this.ctx.sampleRate * 2;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        output[i] = (b0 + b1 + b2) * 0.06;
      }

      this.ambientNoiseSource = this.ctx.createBufferSource();
      this.ambientNoiseSource.buffer = noiseBuffer;
      this.ambientNoiseSource.loop = true;

      // Filter: warm city rumble under 220Hz
      const rumbleFilter = this.ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(220, this.ctx.currentTime);

      // Low street generator hum (50Hz typical of Dhaka street generators)
      this.ambientHumOsc = this.ctx.createOscillator();
      this.ambientHumOsc.type = 'sine';
      this.ambientHumOsc.frequency.setValueAtTime(50, this.ctx.currentTime);

      const humGain = this.ctx.createGain();
      humGain.gain.setValueAtTime(0.045, this.ctx.currentTime);
      this.ambientHumOsc.connect(humGain);

      this.ambientGainNode = this.ctx.createGain();
      this.ambientGainNode.gain.setValueAtTime(0.16, this.ctx.currentTime);

      this.ambientNoiseSource.connect(rumbleFilter);
      rumbleFilter.connect(this.ambientGainNode);
      humGain.connect(this.ambientGainNode);

      this.ambientGainNode.connect(this.ctx.destination);

      this.ambientNoiseSource.start(0);
      this.ambientHumOsc.start(0);

      if (this.ambientStreetTimerId) window.clearInterval(this.ambientStreetTimerId);
      this.ambientStreetTimerId = window.setInterval(() => {
        if (!this.muted) {
          this.playDistantCityCue();
        }
      }, 7200);
    } catch {}
  }

  /** Stops background city ambience & Dhaka FM radio playback */
  public stopAmbience(): void {
    dhakaRadio.setDrivingActive(false);
    if (this.ambientGainNode && this.ctx) {
      try {
        this.ambientGainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
      } catch {}
    }
    window.setTimeout(() => {
      try {
        this.ambientNoiseSource?.stop();
        this.ambientHumOsc?.stop();
      } catch {}
      this.ambientNoiseSource = null;
      this.ambientHumOsc = null;
      this.ambientGainNode = null;
    }, 350);

    if (this.ambientStreetTimerId) {
      window.clearInterval(this.ambientStreetTimerId);
      this.ambientStreetTimerId = null;
    }
  }

  public toggleRadio(): DhakaRadioStationId {
    this.init();
    return dhakaRadio.cycleStation();
  }

  public setRadioStation(station: DhakaRadioStationId): void {
    this.init();
    dhakaRadio.setStation(station);
  }

  public getRadioStation(): DhakaRadioStationId {
    return dhakaRadio.getSnapshot().stationId;
  }

  public getRadioStationLabel(): string {
    const snap = dhakaRadio.getSnapshot();
    if (snap.stationId === 'OFF') return 'রেডিও বন্ধ';
    return `${snap.frequencyLabel} · ${snap.stationNameBn}`;
  }
}

export const soundEngine = new SoundEngine();
