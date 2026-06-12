import { BrainwaveType } from '../types';

// Helper functions for procedural noise generation
function createWhiteNoiseBuffer(ctx: AudioContext, seconds = 3.0): AudioBuffer {
  const bufferSize = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 3.0): AudioBuffer {
  const bufferSize = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0.0, b1 = 0.0, b2 = 0.0, b3 = 0.0, b4 = 0.0, b5 = 0.0, b6 = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    b3 = 0.86650 * b3 + white * 0.3104856;
    b4 = 0.55000 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.0168980;
    data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    data[i] *= 0.11; // rough scale
    b6 = white * 0.115926;
  }
  return buffer;
}

function createBrownNoiseBuffer(ctx: AudioContext, seconds = 3.0): AudioBuffer {
  const bufferSize = ctx.sampleRate * seconds;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + (0.02 * white)) / 1.02;
    lastOut = data[i];
    data[i] *= 3.5; // volume boost for low-frequency brown noise
  }
  return buffer;
}

class AudioEngine {
  public ctx: AudioContext | null = null;
  public analyser: AnalyserNode | null = null;

  // Master Control
  private masterGain: GainNode | null = null;

  // Binaural Beat Oscillators / Merger
  private leftOsc: OscillatorNode | null = null;
  private rightOsc: OscillatorNode | null = null;
  private binauralGain: GainNode | null = null;
  private binauralLeftGain: GainNode | null = null;
  private binauralRightGain: GainNode | null = null;

  // Solfeggio Oscillator
  private solfeggioOsc: OscillatorNode | null = null;
  private solfeggioGain: GainNode | null = null;

  // Procedural Noise Sources (Ocean, Rain, Breeze)
  private oceanSource: AudioBufferSourceNode | null = null;
  private oceanFilter: BiquadFilterNode | null = null;
  private oceanGain: GainNode | null = null;
  private oceanLFO: OscillatorNode | null = null;
  private oceanLFOGain: GainNode | null = null;

  private rainSource: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;

  private breezeSource: AudioBufferSourceNode | null = null;
  private breezeFilter: BiquadFilterNode | null = null;
  private breezeGain: GainNode | null = null;
  private breezeLFO: OscillatorNode | null = null;

  // Continuous Ambient Synth Drone Nodes
  private droneOscs: OscillatorNode[] = [];
  private droneGains: GainNode[] = [];
  private droneFilter: BiquadFilterNode | null = null;
  private ambientGain: GainNode | null = null;

  // Delay / Simple Reverb node for space synthetics
  private delayNode: DelayNode | null = null;
  private delayGain: GainNode | null = null;

  // Tracks active parameters
  private currentBinauralType: BrainwaveType = BrainwaveType.ALPHA;
  private currentBinauralCarrier: number = 150;
  private currentSolfeggioFreq: number = 528;
  private currentAmbientStyle: string = 'none';

  // State
  public isRunning: boolean = false;

  constructor() {
    // Lazy loaded on user interaction
  }

  public init() {
    if (this.ctx) return;

    // Create audio context
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AudioContextClass();

    // Master Analyser Node (for dynamic dashboard visualizations)
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;

    // Master Gain
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.0, this.ctx.currentTime); // fade in on play

    // Connect routing graph
    this.masterGain.connect(this.analyser);
    this.analyser.connect(this.ctx.destination);

    // Initialize individual modules
    this.initBinauralModule();
    this.initSolfeggioModule();
    this.initAmbientModule();
    this.initOceanModule();
    this.initRainModule();
    this.initBreezeModule();

    this.isRunning = true;
  }

  private initBinauralModule() {
    if (!this.ctx || !this.masterGain) return;

    // Stereo Split Binaural Routing
    this.binauralGain = this.ctx.createGain();
    this.binauralGain.gain.setValueAtTime(0.2, this.ctx.currentTime);

    // Channels Merger to control left / right ears directly
    const merger = this.ctx.createChannelMerger(2);

    this.binauralLeftGain = this.ctx.createGain();
    this.binauralRightGain = this.ctx.createGain();

    // Route left gain to channel 0 (left ear), right gain to channel 1 (right ear)
    this.binauralLeftGain.connect(merger, 0, 0);
    this.binauralRightGain.connect(merger, 0, 1);

    merger.connect(this.binauralGain);
    this.binauralGain.connect(this.masterGain);

    this.setupBinauralBeats();
  }

  private setupBinauralBeats() {
    if (!this.ctx || !this.binauralLeftGain || !this.binauralRightGain) return;

    // Stop and clean up old oscillators
    if (this.leftOsc) {
      try { this.leftOsc.stop(); } catch(e) {}
      this.leftOsc.disconnect();
    }
    if (this.rightOsc) {
      try { this.rightOsc.stop(); } catch(e) {}
      this.rightOsc.disconnect();
    }

    // Determine frequencies based on selected beat type
    let beatFreq = 10; // Alpha
    switch (this.currentBinauralType) {
      case BrainwaveType.DELTA:
        beatFreq = 2.5;
        break;
      case BrainwaveType.THETA:
        beatFreq = 6.0;
        break;
      case BrainwaveType.ALPHA:
        beatFreq = 10.0;
        break;
      case BrainwaveType.BETA:
        beatFreq = 18.0;
        break;
      case BrainwaveType.GAMMA:
        beatFreq = 40.0;
        break;
    }

    const carrier = this.currentBinauralCarrier;
    const fLeft = carrier - (beatFreq / 2);
    const fRight = carrier + (beatFreq / 2);

    // Create left oscillator (Carrier - Beat/2)
    this.leftOsc = this.ctx.createOscillator();
    this.leftOsc.type = 'sine';
    this.leftOsc.frequency.setValueAtTime(fLeft, this.ctx.currentTime);

    // Create right oscillator (Carrier + Beat/2)
    this.rightOsc = this.ctx.createOscillator();
    this.rightOsc.type = 'sine';
    this.rightOsc.frequency.setValueAtTime(fRight, this.ctx.currentTime);

    // Connect to panning channels
    this.leftOsc.connect(this.binauralLeftGain);
    this.rightOsc.connect(this.binauralRightGain);

    // Start oscillators
    this.leftOsc.start(0);
    this.rightOsc.start(0);
  }

  private initSolfeggioModule() {
    if (!this.ctx || !this.masterGain) return;

    this.solfeggioGain = this.ctx.createGain();
    this.solfeggioGain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    this.solfeggioGain.connect(this.masterGain);

    this.setupSolfeggioTone();
  }

  private setupSolfeggioTone() {
    if (!this.ctx || !this.solfeggioGain) return;

    // Clean up old oscillator
    if (this.solfeggioOsc) {
      try { this.solfeggioOsc.stop(); } catch(e) {}
      this.solfeggioOsc.disconnect();
      this.solfeggioOsc = null;
    }

    if (this.currentSolfeggioFreq <= 0) {
      return;
    }

    this.solfeggioOsc = this.ctx.createOscillator();
    // Solfeggio tones are super smooth pure sines
    this.solfeggioOsc.type = 'sine';
    this.solfeggioOsc.frequency.setValueAtTime(this.currentSolfeggioFreq, this.ctx.currentTime);
    this.solfeggioOsc.connect(this.solfeggioGain);
    this.solfeggioOsc.start(0);
  }

  private initAmbientModule() {
    if (!this.ctx || !this.masterGain) return;

    // Ambient Pad Synthesizer Chain
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.12, this.ctx.currentTime);

    // High cut filter for warm fluffy analog vibe
    this.droneFilter = this.ctx.createBiquadFilter();
    this.droneFilter.type = 'lowpass';
    this.droneFilter.frequency.setValueAtTime(450, this.ctx.currentTime);
    this.droneFilter.Q.setValueAtTime(1.0, this.ctx.currentTime);

    // Simple Delay Line as a rich space reverb emulator
    this.delayNode = this.ctx.createDelay(2.0);
    this.delayNode.delayTime.setValueAtTime(0.6, this.ctx.currentTime);

    this.delayGain = this.ctx.createGain();
    this.delayGain.gain.setValueAtTime(0.4, this.ctx.currentTime); // feedback volume

    // Connect Delay / Reverb feedback loop
    this.delayNode.connect(this.delayGain);
    this.delayGain.connect(this.delayNode); // feedback loop
    this.delayNode.connect(this.ambientGain);

    this.droneFilter.connect(this.ambientGain);
    // Connect synth to simple delay as well for space depth
    this.droneFilter.connect(this.delayNode);

    this.ambientGain.connect(this.masterGain);

    this.rebuildAmbientStyle();
  }

  private rebuildAmbientStyle() {
    if (!this.ctx || !this.droneFilter) return;

    // Clear old drone oscillators
    this.droneOscs.forEach(osc => {
      try { osc.stop(); } catch(e) {}
      osc.disconnect();
    });
    this.droneOscs = [];

    this.droneGains.forEach(gainNode => {
      gainNode.disconnect();
    });
    this.droneGains = [];

    if (this.currentAmbientStyle === 'none') return;

    // Define harmonious chord triads / multi-octave drones based on selected style
    let frequencies: number[] = [];
    let oscType: OscillatorType = 'sine';
    let filterCutoff = 350;

    if (this.currentAmbientStyle === 'celestial') {
      // Warm Major 9th Celestial Pad (C, E, G, B, D but tuned with A4=432Hz standard)
      frequencies = [129.6, 162.0, 194.4, 243.0, 288.0]; // C3, E3, G3, B3, D4
      oscType = 'triangle'; // triangle waves have rich low harmonics perfect for lowpass filters
      filterCutoff = 500;
    } else if (this.currentAmbientStyle === 'zen') {
      // Sub-bass root note with perfectly balanced geometric 5ths and octaves
      frequencies = [65.4, 110.0, 164.8, 220.0]; // Deep healing grounding drone
      oscType = 'sine';
      filterCutoff = 280;
    } else if (this.currentAmbientStyle === 'starlight') {
      // High-pitched etheral dreamy pentatonic structure
      frequencies = [293.7, 349.2, 440.0, 523.3, 587.3]; // ethereal D4, F4, A4, C5, D5
      oscType = 'triangle';
      filterCutoff = 750;
    }

    this.droneFilter.frequency.setValueAtTime(filterCutoff, this.ctx.currentTime);

    // Build the oscillator bank
    frequencies.forEach((freq, idx) => {
      if (!this.ctx || !this.droneFilter) return;

      const osc = this.ctx.createOscillator();
      osc.type = oscType;
      // Slightly detune to create a lush, choral, and non-fatiguing organic sweep
      const randomDetune = (Math.random() * 2 - 1) * 3.5; 
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      osc.detune.setValueAtTime(randomDetune, this.ctx.currentTime);

      const gain = this.ctx.createGain();
      // Emphasize lower frequencies, soften higher frequencies to prevent auditory fatigue
      const vol = 0.15 / (idx + 1);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);

      osc.connect(gain);
      gain.connect(this.droneFilter);
      osc.start(0);

      this.droneOscs.push(osc);
      this.droneGains.push(gain);
    });
  }

  // Generate note on demand for creative user keyboards / generative autopilot
  public playSynthesizedBell(freq: number, toneStyle: 'celestial' | 'zen' | 'starlight') {
    if (!this.ctx || !this.masterGain || !this.isRunning) return;

    const bellOsc = this.ctx.createOscillator();
    const bellGain = this.ctx.createGain();
    const bellFilter = this.ctx.createBiquadFilter();

    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    bellFilter.type = 'lowpass';
    bellFilter.frequency.setValueAtTime(toneStyle === 'starlight' ? 1200 : 800, this.ctx.currentTime);

    bellGain.gain.setValueAtTime(0.0, this.ctx.currentTime);
    // Envelope: Fast exponential attack, long elegant decay (resembles high-end steel tongue pans or tibetan bowls)
    const now = this.ctx.currentTime;
    bellGain.gain.linearRampToValueAtTime(0.12, now + 0.1);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.0); // 5s absolute fade

    bellOsc.connect(bellFilter);
    bellFilter.connect(bellGain);
    
    // Connect to ambient delay line to provide lush reverberations
    if (this.delayNode) {
      bellGain.connect(this.delayNode);
    }
    bellGain.connect(this.masterGain);

    bellOsc.start(now);
    bellOsc.stop(now + 5.2);
  }

  private initOceanModule() {
    if (!this.ctx || !this.masterGain) return;

    // Ocean Waves Synthesis: Noise buffer + sweeping Bandpass filter + slow LFO volume modulation
    this.oceanGain = this.ctx.createGain();
    this.oceanGain.gain.setValueAtTime(0.15, this.ctx.currentTime);

    this.oceanFilter = this.ctx.createBiquadFilter();
    this.oceanFilter.type = 'bandpass';
    this.oceanFilter.frequency.setValueAtTime(320, this.ctx.currentTime);
    this.oceanFilter.Q.setValueAtTime(1.5, this.ctx.currentTime); // tight resonance gives "spilling spray" tone

    const pinkNoise = createPinkNoiseBuffer(this.ctx, 4.0);
    this.oceanSource = this.ctx.createBufferSource();
    this.oceanSource.buffer = pinkNoise;
    this.oceanSource.loop = true;

    // LFO to sweep the bandpass frequency to emulate seawater movement (approx 8.5 seconds cycle)
    this.oceanLFO = this.ctx.createOscillator();
    this.oceanLFO.type = 'sine';
    this.oceanLFO.frequency.setValueAtTime(0.12, this.ctx.currentTime); // 0.12 Hz (approx 8.3s sweep)

    this.oceanLFOGain = this.ctx.createGain();
    // Swell the cutoff frequency between 200Hz and 550Hz
    this.oceanLFOGain.gain.setValueAtTime(170, this.ctx.currentTime); 

    // Modulate the volume alongside the cutoff (louder as waves break/cutoff rises, quieter as they retract)
    const waveAmpLFO = this.ctx.createGain();
    waveAmpLFO.gain.setValueAtTime(0.0, this.ctx.currentTime);

    // Connect LFO graph
    this.oceanLFO.connect(this.oceanLFOGain);
    this.oceanLFOGain.connect(this.oceanFilter.frequency); // sweeps filter frequency

    // Connect audio signal graph
    this.oceanSource.connect(this.oceanFilter);
    this.oceanFilter.connect(this.oceanGain);
    this.oceanGain.connect(this.masterGain);

    // Start Ocean synth
    this.oceanSource.start(0);
    this.oceanLFO.start(0);
  }

  private initRainModule() {
    if (!this.ctx || !this.masterGain) return;

    // Rain: Pink/Brown noise filtered around 900Hz + random dynamic sparkles
    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.setValueAtTime(0.1, this.ctx.currentTime);

    this.rainFilter = this.ctx.createBiquadFilter();
    this.rainFilter.type = 'highpass';
    this.rainFilter.frequency.setValueAtTime(750, this.ctx.currentTime);

    const brownNoise = createBrownNoiseBuffer(this.ctx, 4.0);
    this.rainSource = this.ctx.createBufferSource();
    this.rainSource.buffer = brownNoise;
    this.rainSource.loop = true;

    this.rainSource.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);

    this.rainSource.start(0);
  }

  private initBreezeModule() {
    if (!this.ctx || !this.masterGain) return;

    // Forest wind/breeze: Pink noise with very slow bandpass sweep (14 seconds period)
    this.breezeGain = this.ctx.createGain();
    this.breezeGain.gain.setValueAtTime(0.1, this.ctx.currentTime);

    this.breezeFilter = this.ctx.createBiquadFilter();
    this.breezeFilter.type = 'bandpass';
    this.breezeFilter.frequency.setValueAtTime(220, this.ctx.currentTime);
    this.breezeFilter.Q.setValueAtTime(0.7, this.ctx.currentTime);

    const pinkNoise = createPinkNoiseBuffer(this.ctx, 5.0);
    this.breezeSource = this.ctx.createBufferSource();
    this.breezeSource.buffer = pinkNoise;
    this.breezeSource.loop = true;

    this.breezeLFO = this.ctx.createOscillator();
    this.breezeLFO.type = 'sine';
    this.breezeLFO.frequency.setValueAtTime(0.07, this.ctx.currentTime); // very slow 14.2s cycle

    const breezeLFOGain = this.ctx.createGain();
    breezeLFOGain.gain.setValueAtTime(90, this.ctx.currentTime); // sweep range

    this.breezeLFO.connect(breezeLFOGain);
    breezeLFOGain.connect(this.breezeFilter.frequency);

    this.breezeSource.connect(this.breezeFilter);
    this.breezeFilter.connect(this.breezeGain);
    this.breezeGain.connect(this.masterGain);

    this.breezeSource.start(0);
    this.breezeLFO.start(0);
  }

  // --- External Control APIs ---

  // Toggles the Audio Context (Unlocks on click, smoothly fades in/out)
  public async togglePlayback(playState: boolean): Promise<boolean> {
    if (!this.ctx) {
      this.init();
    }

    if (!this.ctx || !this.masterGain) return false;

    if (playState) {
      // Resume if browser suspended it (required block)
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume();
      }

      // Smooth fade in preventing pops
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(1.0, now + 1.2); // 1.2s smooth fade
      return true;
    } else {
      // Smooth fade out
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0, now + 0.8); // 0.8s slide
      return false;
    }
  }

  // Update Volumes dynamically
  public updateVolumes(volMap: {
    master: number;
    binaural: number;
    solfeggio: number;
    ambient: number;
    ocean: number;
    rain: number;
    breeze: number;
  }) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Logarithmic curve mappings for human sensory perception
    const logScale = (val: number) => Math.pow(val, 1.8);

    if (this.binauralGain) {
      this.binauralGain.gain.linearRampToValueAtTime(logScale(volMap.binaural) * 0.4, now + 0.15);
    }
    if (this.solfeggioGain) {
      this.solfeggioGain.gain.linearRampToValueAtTime(logScale(volMap.solfeggio) * 0.2, now + 0.15);
    }
    if (this.ambientGain) {
      this.ambientGain.gain.linearRampToValueAtTime(logScale(volMap.ambient) * 0.35, now + 0.15);
    }
    if (this.oceanGain) {
      this.oceanGain.gain.linearRampToValueAtTime(logScale(volMap.ocean) * 0.5, now + 0.25);
    }
    if (this.rainGain) {
      this.rainGain.gain.linearRampToValueAtTime(logScale(volMap.rain) * 0.45, now + 0.25);
    }
    if (this.breezeGain) {
      this.breezeGain.gain.linearRampToValueAtTime(logScale(volMap.breeze) * 0.4, now + 0.25);
    }
  }

  // Switch Binaural wave modes
  public setBinaural(type: BrainwaveType, carrierFreq = 150) {
    this.currentBinauralType = type;
    this.currentBinauralCarrier = carrierFreq;
    if (this.isRunning && this.ctx) {
      this.setupBinauralBeats();
    }
  }

  // Switch Solfeggio Tones
  public setSolfeggio(freq: number) {
    this.currentSolfeggioFreq = freq;
    if (this.isRunning && this.ctx) {
      this.setupSolfeggioTone();
    }
  }

  // Switch Ambient Styles
  public setAmbientStyle(style: string) {
    this.currentAmbientStyle = style;
    if (this.isRunning && this.ctx) {
      this.rebuildAmbientStyle();
    }
  }

  // Cleanup completely on unmount
  public destroy() {
    this.isRunning = false;
    this.droneOscs.forEach(o => { try{ o.stop(); }catch(e){} o.disconnect(); });
    if (this.leftOsc) { try{ this.leftOsc.stop(); }catch(e){} this.leftOsc.disconnect(); }
    if (this.rightOsc) { try{ this.rightOsc.stop(); }catch(e){} this.rightOsc.disconnect(); }
    if (this.solfeggioOsc) { try{ this.solfeggioOsc.stop(); }catch(e){} this.solfeggioOsc.disconnect(); }
    if (this.oceanSource) { try{ this.oceanSource.stop(); }catch(e){} this.oceanSource.disconnect(); }
    if (this.rainSource) { try{ this.rainSource.stop(); }catch(e){} this.rainSource.disconnect(); }
    if (this.breezeSource) { try{ this.breezeSource.stop(); }catch(e){} this.breezeSource.disconnect(); }
    if (this.oceanLFO) { try{ this.oceanLFO.stop(); }catch(e){} this.oceanLFO.disconnect(); }
    if (this.breezeLFO) { try{ this.breezeLFO.stop(); }catch(e){} this.breezeLFO.disconnect(); }
    
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch(e) {}
    }
    this.ctx = null;
  }
}

// Singleton instances are extremely stable across React hot-reloading
export const audioEngine = new AudioEngine();
