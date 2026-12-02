import { AcousticPreset, HarmonicRatio, TuningScale } from '../types/acoustics';

export const ACOUSTIC_PRESETS: AcousticPreset[] = [
  {
    id: 'maltese-cross',
    name: 'Maltese Cross',
    geometry: 'square',
    modeN: 2,
    modeM: 4,
    frequencyHz: 288.0,
    excitation: 0.72,
    pendulumSpeed: 1.0,
    description: 'Low-order antisymmetric eigenmode producing four broad quadrant nodal arcs.',
  },
  {
    id: 'hexagonal-lattice',
    name: 'Hexagonal Lattice',
    geometry: 'square',
    modeN: 3,
    modeM: 5,
    frequencyHz: 396.0,
    excitation: 0.78,
    pendulumSpeed: 1.0,
    description: 'Classic 3:5 coupled standing wave forming crisp interwoven nodal cells.',
  },
  {
    id: 'cathedral-rose',
    name: 'Cathedral Rose',
    geometry: 'square',
    modeN: 5,
    modeM: 7,
    frequencyHz: 528.0,
    excitation: 0.84,
    pendulumSpeed: 1.15,
    description: 'High-density symmetric interference mesh with fine silica striations.',
  },
  {
    id: 'standing-diamond',
    name: 'Standing Diamond',
    geometry: 'square',
    modeN: 1,
    modeM: 3,
    frequencyHz: 216.0,
    excitation: 0.65,
    pendulumSpeed: 0.85,
    description: 'Fundamental third-partial mode locking particles into a central lozenge.',
  },
  {
    id: 'bessel-mandala',
    name: 'Bessel Mandala',
    geometry: 'circular',
    modeN: 4,
    modeM: 3,
    frequencyHz: 432.0,
    excitation: 0.76,
    pendulumSpeed: 1.0,
    description: 'Circular drumhead eigenfunction combining 4 radial diameters with 3 nodal rings.',
  },
  {
    id: 'radial-starburst',
    name: 'Radial Starburst',
    geometry: 'circular',
    modeN: 6,
    modeM: 2,
    frequencyHz: 576.0,
    excitation: 0.82,
    pendulumSpeed: 1.25,
    description: 'Twelve-spoked azimuthal standing wave across a free-edge circular disc.',
  },
];

export const HARMONIC_RATIOS: HarmonicRatio[] = [
  { label: 'Unison', ratioText: '1:1', modeN: 2, modeM: 3, multiplier: 1.0 },
  { label: 'Major Third', ratioText: '5:4', modeN: 4, modeM: 5, multiplier: 1.25 },
  { label: 'Perfect Fourth', ratioText: '4:3', modeN: 3, modeM: 4, multiplier: 4 / 3 },
  { label: 'Perfect Fifth', ratioText: '3:2', modeN: 2, modeM: 3, multiplier: 1.5 },
  { label: 'Major Sixth', ratioText: '5:3', modeN: 3, modeM: 5, multiplier: 5 / 3 },
  { label: 'Octave', ratioText: '2:1', modeN: 4, modeM: 8, multiplier: 2.0 },
];

const SCALE_RATIOS: Record<TuningScale, number[]> = {
  just: [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8, 2, 9 / 4, 5 / 2, 8 / 3, 3, 10 / 3, 15 / 4, 4],
  pentatonic: [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2, 3, 10 / 3, 4, 9 / 2, 5, 6, 20 / 3],
  pythagorean: [
    1,
    9 / 8,
    81 / 64,
    4 / 3,
    3 / 2,
    27 / 16,
    243 / 128,
    2,
    9 / 4,
    81 / 32,
    8 / 3,
    3,
    27 / 8,
    243 / 64,
    4,
  ],
  chromatic: Array.from({ length: 15 }, (_, i) => Math.pow(2, i / 12)),
};

export function getPendulumFrequency(
  index: number,
  baseHz: number,
  scale: TuningScale
): number {
  const ratios = SCALE_RATIOS[scale];
  const ratio = ratios[index % ratios.length];
  // Anchor around a pleasant musical register regardless of plate Hz
  const anchor = Math.max(130.81, Math.min(392.0, baseHz * 0.55));
  return anchor * ratio;
}
