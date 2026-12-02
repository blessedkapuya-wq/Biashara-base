import { TimbreMode } from '../types/acoustics';

export class AcousticEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  private droneOsc: OscillatorNode | null = null;
  private droneSubOsc: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;

  private isMuted = true;
  private droneEnabled = false;
  private activeFrequency = 396;

  public async enable(): Promise<boolean> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -16;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 4;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.2;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.72;

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(2.4, 2.8);
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.24;

      this.masterGain.connect(this.compressor);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(this.compressor);
      this.compressor.connect(this.ctx.destination);

      this.setupDrone();
    }

    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }

    this.isMuted = false;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.72, this.ctx.currentTime, 0.04);
    }
    this.updateDroneGain();
    return true;
  }

  public mute(): void {
    this.isMuted = true;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.05);
    }
    this.updateDroneGain();
  }

  public getIsEnabled(): boolean {
    return !this.isMuted && this.ctx !== null && this.ctx.state === 'running';
  }

  public setDroneEnabled(enabled: boolean): void {
    this.droneEnabled = enabled;
    this.updateDroneGain();
  }

  public setPlateFrequency(freqHz: number): void {
    this.activeFrequency = freqHz;
    if (!this.ctx || !this.droneOsc || !this.droneSubOsc) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(55, Math.min(1800, freqHz));
    this.droneOsc.frequency.setTargetAtTime(clamped, now, 0.05);
    this.droneSubOsc.frequency.setTargetAtTime(clamped * 0.5, now, 0.05);
  }

  private setupDrone(): void {
    if (!this.ctx || !this.masterGain) return;
    this.droneOsc = this.ctx.createOscillator();
    this.droneOsc.type = 'sine';
    this.droneOsc.frequency.value = this.activeFrequency;

    this.droneSubOsc = this.ctx.createOscillator();
    this.droneSubOsc.type = 'triangle';
    this.droneSubOsc.frequency.value = this.activeFrequency * 0.5;

    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.value = 950;

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0;

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.25;

    this.droneOsc.connect(this.droneFilter);
    this.droneSubOsc.connect(subGain);
    subGain.connect(this.droneFilter);
    this.droneFilter.connect(this.droneGain);
    this.droneGain.connect(this.masterGain);

    this.droneOsc.start();
    this.droneSubOsc.start();
  }

  private updateDroneGain(): void {
    if (!this.ctx || !this.droneGain) return;
    const target = !this.isMuted && this.droneEnabled ? 0.095 : 0;
    this.droneGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  public triggerNote(
    freqHz: number,
    velocity = 0.45,
    timbre: TimbreMode = 'celesta',
    pan = 0
  ): void {
    if (this.isMuted || !this.ctx || !this.masterGain || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const clampedFreq = Math.max(60, Math.min(3500, freqHz));
    const safeVel = Math.max(0.05, Math.min(0.9, velocity));

    const panner = this.ctx.createStereoPanner();
    panner.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    panner.connect(this.masterGain);

    if (timbre === 'celesta') {
      this.playPartial(clampedFreq, safeVel * 0.35, 1.85, 'sine', panner, now);
      this.playPartial(clampedFreq * 2, safeVel * 0.14, 1.1, 'sine', panner, now);
      this.playPartial(clampedFreq * 4.01, safeVel * 0.05, 0.35, 'triangle', panner, now);
    } else if (timbre === 'glass') {
      this.playPartial(clampedFreq, safeVel * 0.32, 2.5, 'sine', panner, now, 0.035);
      this.playPartial(clampedFreq * 2.756, safeVel * 0.08, 1.4, 'sine', panner, now, 0.04);
    } else if (timbre === 'brass') {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(clampedFreq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(clampedFreq * 1.4, now);
      filter.frequency.exponentialRampToValueAtTime(clampedFreq * 4.2, now + 0.06);
      filter.frequency.exponentialRampToValueAtTime(clampedFreq * 1.1, now + 1.1);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(safeVel * 0.22, now + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);

      osc.connect(filter);
      filter.connect(env);
      env.connect(panner);
      osc.start(now);
      osc.stop(now + 1.4);
    } else {
      this.playPartial(clampedFreq, safeVel * 0.32, 1.5, 'sine', panner, now, 0.008);
    }
  }

  private playPartial(
    freq: number,
    gainPeak: number,
    duration: number,
    type: OscillatorType,
    dest: AudioNode,
    now: number,
    attack = 0.006
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainPeak, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(env);
    env.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  private createImpulseResponse(duration: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
