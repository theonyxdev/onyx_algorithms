/**
 * "Perlin worlds": a map generator around algorithms/procedural/perlin.
 * No DOM here: this file turns a seed into map pixels and numbers, the website puts them on a canvas.
 *
 * Challenge: find the seed with the highest mountain. Only the standard 5 layers count,
 * otherwise everyone would just crank the layers.
 */
import {heightMap} from '#algorithms/procedural/perlin/perlin';

export const DEFAULT_OCTAVES = 5;
export const MAX_SEED = 999_999;
export const SEA = 0.48;
/** Height 1.0 in metres above the sea (a rare peak can go higher). */
export const TOP_METRES = 4800;

type RGB = readonly [number, number, number];
/** Height bands, bottom up: [upper edge, colour]. */
const BANDS: readonly (readonly [number, RGB])[] = [
  [0.36, [17, 52, 98]],     // deep water
  [SEA, [31, 95, 153]],     // shallow water
  [0.505, [217, 197, 138]], // sand
  [0.6, [86, 154, 66]],     // grass
  [0.7, [47, 110, 52]],     // forest
  [0.8, [125, 116, 104]],   // rock
  [Infinity, [238, 242, 245]], // snow
];

export function colourOf(h: number): RGB {
  return BANDS.find(([edge]) => h < edge)![1];
}

export interface World {
  readonly seed: number;
  readonly octaves: number;
  readonly size: number;
  /** RGBA, row by row, ready for ImageData. */
  readonly pixels: Uint8ClampedArray;
  /** The highest point in metres above the sea (0 if the whole map is water). */
  readonly peak: number;
  /** Share of the map under water, 0…100. */
  readonly water: number;
}

export function buildWorld(seed: number, size = 256, octaves = DEFAULT_OCTAVES): World {
  const h = heightMap(seed, size, octaves);
  const pixels = new Uint8ClampedArray(size * size * 4);
  let max = 0, wet = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x;
      const v = h[i];
      max = Math.max(max, v);
      if (v < SEA) wet++;
      // Light from the top left: rising towards it is brighter, falling away is darker. Water stays flat.
      const upLeft = h[Math.max(0, y - 1) * size + Math.max(0, x - 1)];
      const shade = v < SEA ? 1 : Math.min(1.35, Math.max(0.6, 1 + (v - upLeft) * 18));
      const [r, g, b] = colourOf(v);
      pixels.set([r * shade, g * shade, b * shade, 255], i * 4);
    }
  }
  return {
    seed, octaves, size, pixels,
    peak: max <= SEA ? 0 : Math.round(((max - SEA) / (1 - SEA)) * TOP_METRES),
    water: Math.round((wet / (size * size)) * 100),
  };
}

export const randomSeed = (random = Math.random): number => 1 + Math.floor(random() * MAX_SEED);

/** A seed from user text: digits only, 1…MAX_SEED, or null. */
export function parseSeed(text: string): number | null {
  const n = Number(text.trim());
  return Number.isInteger(n) && n >= 1 && n <= MAX_SEED ? n : null;
}
