export type WorkspaceView = 'observatory' | 'chladni' | 'pendulum' | 'theory';

export type PlateGeometry = 'square' | 'circular';

export type TimbreMode = 'celesta' | 'glass' | 'brass' | 'sine';

export type TuningScale = 'just' | 'pentatonic' | 'pythagorean' | 'chromatic';

export interface AcousticPreset {
  id: string;
  name: string;
  geometry: PlateGeometry;
  modeN: number;
  modeM: number;
  frequencyHz: number;
  excitation: number;
  pendulumSpeed: number;
  description: string;
}

export interface HarmonicRatio {
  label: string;
  ratioText: string;
  modeN: number;
  modeM: number;
  multiplier: number;
}

export interface ProbeReading {
  x: number;
  y: number;
  amplitude: number;
  isNodal: boolean;
}
