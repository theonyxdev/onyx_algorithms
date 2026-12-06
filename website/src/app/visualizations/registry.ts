import type {Type} from '@angular/core';

/**
 * Folder name in visualizations/ → the Angular component that hosts it.
 * Each entry is a lazy import, so every game becomes its own chunk.
 * build-content.mjs checks that the folder exists; this map says how to show it.
 */
const VISUALIZATIONS: Record<string, () => Promise<Type<unknown>>> = {
  astar: () => import('./hide-from-astar/hide-from-astar-game').then(m => m.HideFromAstarGame),
  dijkstra: () => import('./race-dijkstra/race-dijkstra-game').then(m => m.RaceDijkstraGame),
  minimax: () => import('./beat-minimax/beat-minimax-game').then(m => m.BeatMinimaxGame),
  perlin: () => import('./perlin-worlds/perlin-worlds-game').then(m => m.PerlinWorldsGame),
  levenshtein: () => import('./fool-levenshtein/fool-levenshtein-game').then(m => m.FoolLevenshteinGame),
};

export async function loadVisualization(name: string): Promise<Type<unknown> | undefined> {
  return VISUALIZATIONS[name]?.();
}
