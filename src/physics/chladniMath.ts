import { PlateGeometry } from '../types/acoustics';

// Fast series evaluation of Bessel function of the first kind J_n(x)
export function besselJ(n: number, x: number): number {
  const absX = Math.abs(x);
  if (absX < 1e-8) {
    return n === 0 ? 1 : 0;
  }

  let sum = 0;
  let term = Math.pow(absX / 2, n);
  // Divide by n!
  for (let k = 2; k <= n; k++) {
    term /= k;
  }

  const x2 = -(absX * absX) / 4;
  for (let m = 0; m < 24; m++) {
    sum += term;
    if (Math.abs(term) < 1e-10 * (Math.abs(sum) + 1e-12)) break;
    term *= x2 / ((m + 1) * (m + n + 1));
  }

  return x < 0 && n % 2 !== 0 ? -sum : sum;
}

// Precompute Bessel zeros j_{n, m} using McMahon approximation + Newton-Raphson polish
const besselZeroCache = new Map<string, number>();

export function getBesselZero(n: number, m: number): number {
  const key = `${n}:${m}`;
  const cached = besselZeroCache.get(key);
  if (cached !== undefined) return cached;

  // First zero approximation
  let root = (m + n * 0.5 - 0.25) * Math.PI;
  if (n === 0 && m === 1) root = 2.4048;

  for (let iter = 0; iter < 5; iter++) {
    const jn = besselJ(n, root);
    const jnMinus = n > 0 ? besselJ(n - 1, root) : -besselJ(1, root);
    const jnPlus = besselJ(n + 1, root);
    const deriv = 0.5 * (jnMinus - jnPlus);
    if (Math.abs(deriv) < 1e-9) break;
    root -= jn / deriv;
  }

  besselZeroCache.set(key, root);
  return root;
}

/**
 * Evaluates normalized standing wave amplitude Psi(x, y) in [-1, 1]
 * x, y are in [-1, 1] centered at the plate origin.
 */
export function evaluateChladniAmplitude(
  x: number,
  y: number,
  geometry: PlateGeometry,
  modeN: number,
  modeM: number,
  frequencyHz: number
): number {
  // Subtle frequency detune coupling: shifts relative phase & harmonic mix as Hz changes
  const detune = ((frequencyHz % 120) / 120 - 0.5) * 0.32;

  if (geometry === 'square') {
    // Map [-1, 1] -> [0, 1] for classic free-edge square Chladni plate
    const u = (x + 1) * 0.5;
    const v = (y + 1) * 0.5;
    const a = 1.0;
    const b = modeN === modeM ? 0.65 : -1.0 + detune * 0.45;
    const val =
      a * Math.cos(modeN * Math.PI * u) * Math.cos(modeM * Math.PI * v) +
      b * Math.cos(modeM * Math.PI * u) * Math.cos(modeN * Math.PI * v);
    return val * 0.5;
  }

  // Circular plate using Bessel radial function + azimuthal cosine
  const r = Math.hypot(x, y);
  if (r > 1.0) return 1.0;
  const theta = Math.atan2(y, x);
  const k = getBesselZero(modeN, Math.max(1, modeM));
  const radial = besselJ(modeN, k * r);
  const angular = Math.cos(modeN * theta + detune * Math.PI * 0.5);
  return radial * angular;
}
