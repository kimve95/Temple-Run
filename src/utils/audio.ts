/**
 * Web Audio API synthesizer and music engine for Temple Run 3D
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicInterval: any = null;
  private currentTrack = 0;
  private isMusicPlaying = false;
  private soundEnabled = true;
  private musicEnabled = true;
  private volume = 0.5;

  private initCtx() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setSoundEnabled(val: boolean) {
    this.soundEnabled = val;
  }

  public setMusicEnabled(val: boolean) {
    this.musicEnabled = val;
    if (!val) {
      this.stopMusic();
    } else if (this.isMusicPlaying) {
      this.playMusic(this.currentTrack);
    }
  }

  public setVolume(val: number) {
    this.volume = Math.max(0, Math.min(1, val));
  }

  // Sound Effects
  public playCoin() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(987.77, now); // B5
    osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    gain.gain.setValueAtTime(this.volume * 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playJump() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, now);
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.2);

    gain.gain.setValueAtTime(this.volume * 0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playSlide() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    // Noise buffer for slide
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(200, this.ctx.currentTime + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(this.volume * 0.4, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
  }

  public playCrash() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const now = this.ctx.currentTime;

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.4);

    gain.gain.setValueAtTime(this.volume * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playPowerUp() {
    if (!this.soundEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      const now = this.ctx!.currentTime + idx * 0.08;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(this.volume * 0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(gain);
      gain.connect(this.ctx!.destination);

      osc.start(now);
      osc.stop(now + 0.25);
    });
  }

  // Background Music (3 Demo AI-Generated / Procedural Soundtracks)
  public playMusic(trackIndex: number = 0) {
    this.currentTrack = trackIndex;
    this.isMusicPlaying = true;
    this.stopMusic();

    if (!this.musicEnabled) return;
    this.initCtx();
    if (!this.ctx) return;

    let step = 0;
    const tempos = [240, 200, 280]; // ms per step
    const tempo = tempos[trackIndex % tempos.length];

    // Scales for different tracks
    const scales = [
      [130.81, 164.81, 196.00, 220.00, 261.63, 329.63], // C minor tribal
      [146.83, 174.61, 220.00, 261.63, 293.66, 349.23], // D minor synthwave
      [110.00, 130.81, 146.83, 164.81, 196.00, 220.00]  // A minor ambient pulse
    ];
    const scale = scales[trackIndex % scales.length];

    this.musicInterval = setInterval(() => {
      if (!this.isMusicPlaying || !this.musicEnabled || !this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Pattern generation based on track
      let freq = scale[step % scale.length];
      if (trackIndex === 1 && step % 4 === 0) freq *= 1.5;
      if (trackIndex === 2 && step % 2 === 0) freq *= 0.5;

      osc.type = trackIndex === 1 ? 'sawtooth' : trackIndex === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const noteDuration = tempo / 1000 * 0.8;
      gain.gain.setValueAtTime(this.volume * 0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + noteDuration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + noteDuration);

      // Add rhythmic bass drum on track 1 & 2
      if (trackIndex === 1 && (step % 4 === 0 || step % 4 === 2)) {
        const kick = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(120, now);
        kick.frequency.exponentialRampToValueAtTime(30, now + 0.15);
        kickGain.gain.setValueAtTime(this.volume * 0.35, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        kick.connect(kickGain);
        kickGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.15);
      }

      step++;
    }, tempo);
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
  }

  public toggleMusic(trackIndex?: number) {
    if (this.isMusicPlaying) {
      this.stopMusic();
      return false;
    } else {
      this.playMusic(trackIndex ?? this.currentTrack);
      return true;
    }
  }

  public nextTrack() {
    this.currentTrack = (this.currentTrack + 1) % 3;
    if (this.isMusicPlaying) {
      this.playMusic(this.currentTrack);
    }
    return this.currentTrack;
  }
}

export const soundEngine = new SoundEngine();
