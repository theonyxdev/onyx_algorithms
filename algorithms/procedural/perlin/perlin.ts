/**
 * Perlin noise — he builds whole worlds out of one number.
 *
 * Plain random numbers give static, like a TV with no signal. Perlin puts a random slope
 * (a gradient) at every corner of a grid and blends between them smoothly, so neighbouring
 * points get similar heights: hills instead of static. Layers of smaller, weaker noise on top
 * (octaves) turn hills into mountains. The seed decides which slopes come out: same seed, same world.
 *
 * Ken Perlin, 1983; the smoother fade curve is from his "Improving Noise" (2002).
 * The visualization in visualizations/perlin imports this file.
 */

/** A small seeded random generator (mulberry32): the same seed always gives the same numbers. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 6t⁵ − 15t⁴ + 10t³: goes from 0 to 1 with zero slope and zero curvature at both ends, so no seams. */
export const fade = (t: number): number => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface Noise {
  /** 1D noise: random slopes at whole numbers, smooth in between. 0 at every whole number. */
  noise1(x: number): number;
  /** 2D noise, roughly in −1…1. 0 at every grid corner. */
  noise2(x: number, y: number): number;
  /** The slope he picked at whole number `i` (1D). */
  slope1(i: number): number;
}

/** Noise for one seed. The seed shuffles a table of 256 entries, and that table picks the slopes. */
export function perlin(seed: number): Noise {
  const random = seededRandom(seed);
  const perm = Array.from({length: 256}, (_, i) => i);
  for (let i = 255; i > 0; i--) {             // Fisher–Yates shuffle
    const j = Math.floor(random() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const p = [...perm, ...perm];
  const slopes = Array.from({length: 256}, () => random() * 2 - 1);
  const hash = (x: number, y = 0) => p[p[x & 255] + (y & 255)];

  // Eight directions for the 2D slopes.
  const GX = [1, -1, 0, 0, Math.SQRT1_2, -Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT1_2];
  const GY = [0, 0, 1, -1, Math.SQRT1_2, Math.SQRT1_2, -Math.SQRT1_2, -Math.SQRT1_2];
  const dot = (h: number, x: number, y: number) => GX[h & 7] * x + GY[h & 7] * y;

  const slope1 = (i: number) => slopes[hash(i)];

  return {
    slope1,
    noise1(x) {
      const i = Math.floor(x), t = x - i;
      // Each end's slope continued to x, blended by the fade curve.
      return lerp(slope1(i) * t, slope1(i + 1) * (t - 1), fade(t)) * 2;
    },
    noise2(x, y) {
      const xi = Math.floor(x), yi = Math.floor(y);
      const xf = x - xi, yf = y - yi;
      const u = fade(xf), v = fade(yf);
      const a = lerp(dot(hash(xi, yi), xf, yf), dot(hash(xi + 1, yi), xf - 1, yf), u);
      const b = lerp(dot(hash(xi, yi + 1), xf, yf - 1), dot(hash(xi + 1, yi + 1), xf - 1, yf - 1), u);
      return lerp(a, b, v) * Math.SQRT2;
    },
  };
}

/**
 * Layers ("octaves") of the same noise: each next one twice as fine and half as strong.
 * The sum is divided by the total strength, so it stays in about −1…1 whatever the count.
 */
export function layered(noise: Noise, x: number, y: number, octaves: number): number {
  let sum = 0, amplitude = 1, frequency = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    sum += noise.noise2(x * frequency, y * frequency) * amplitude;
    total += amplitude;
    amplitude *= 0.5;
    frequency *= 2;
  }
  return sum / total;
}

/**
 * A square height map, `size` × `size`, `cells` grid squares across, row by row.
 * Heights sit around 0.5 and mostly within 0…1; they are not cut off, so a rare high peak stays high.
 */
export function heightMap(seed: number, size: number, octaves: number, cells = 4): Float32Array {
  const noise = perlin(seed);
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = layered(noise, (x / size) * cells, (y / size) * cells, octaves);
      out[y * size + x] = 0.5 + v * 0.85;
    }
  }
  return out;
}
