/**
 * Autocorrelation pitch estimate (monophonic). Returns Hz or null if unclear.
 * Works for ~80 Hz–1200 Hz with typical mic sample rates.
 */
export function detectPitchHz(
  buffer: Float32Array,
  sampleRate: number,
): number | null {
  const n = buffer.length;
  if (n < 256) return null;

  let rms = 0;
  for (let i = 0; i < n; i++) rms += buffer[i] * buffer[i];
  rms = Math.sqrt(rms / n);
  if (rms < 0.015) return null;

  const r = new Float32Array(n);
  for (let lag = 0; lag < n; lag++) {
    let sum = 0;
    for (let i = 0; i < n - lag; i++) {
      sum += buffer[i] * buffer[i + lag];
    }
    r[lag] = sum;
  }

  let d = 0;
  while (d < n - 1 && r[d] > r[d + 1]) d++;
  let max = -1;
  let maxPos = d;
  for (let i = d; i < n; i++) {
    if (r[i] > max) {
      max = r[i];
      maxPos = i;
    }
  }

  const T0 = maxPos;
  if (T0 < 2) return null;
  const f = sampleRate / T0;
  if (f < 70 || f > 2000) return null;
  return f;
}
