export enum BrainwaveType {
  DELTA = 'DELTA',
  THETA = 'THETA',
  ALPHA = 'ALPHA',
  BETA = 'BETA',
  GAMMA = 'GAMMA',
}

export interface BrainwaveDefinition {
  type: BrainwaveType;
  name: string;
  frequency: number; // Beat frequency in Hz (e.g., 6)
  carrier: number; // Carrier frequency in Hz (e.g., 150)
  benefits: string;
  colorClass: string; // Tailwind class color accent
  neuralPattern: string; // Text description of the associated EEG pattern
  range: string; // The frequency range (e.g., "0.5 - 4 Hz")
}

export interface SolfeggioFrequency {
  frequency: number; // e.g. 528
  name: string;
  benefit: string;
  colorClass: string;
}

export interface SoundPreset {
  id: string;
  name: string;
  description: string;
  isCustom?: boolean;
  volumes: {
    master: number;
    binaural: number;
    solfeggio: number;
    ambient: number;
    ocean: number;
    rain: number;
    breeze: number;
  };
  binauralType: BrainwaveType;
  solfeggioFreq: number; // Freq in Hz, 0 for off
  ambientToneId: string; // 'none' | 'celestial' | 'zen' | 'starlight'
  binauralCarrier: number;
}

export interface AudioStatus {
  isPlaying: boolean;
  activeBinaural: BrainwaveType;
  activeSolfeggio: number; // 0 means muted
  activeAmbient: string;   // 'none' | 'celestial' | 'zen' | 'starlight'
  isAutoMelody: boolean;
  volumes: {
    master: number;
    binaural: number;
    solfeggio: number;
    ambient: number;
    ocean: number;
    rain: number;
    breeze: number;
  };
}
