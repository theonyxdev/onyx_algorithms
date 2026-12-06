/**
 * Dijkstra on a road map — the navigator who knows how to get you home faster.
 *
 * Every crossroad gets a label: minutes from you, as far as he knows so far.
 * He always settles the closest crossroad that is not settled yet, and from it
 * tries every road: if going through it is faster than the label on the other end,
 * he rewrites that label. When home gets settled, its label is final.
 *
 * Road times must not be negative. The visualization in visualizations/dijkstra imports this file.
 */

export interface Road {
  readonly from: string;
  readonly to: string;
  /** Minutes. Roads go both ways. */
  readonly minutes: number;
}

export type Step =
  | {readonly kind: 'settle'; readonly node: string; readonly minutes: number}
  | {readonly kind: 'label'; readonly node: string; readonly minutes: number; readonly was: number | null; readonly via: string};

export interface Route {
  /** Crossroads from start to goal, or null when the goal cannot be reached. */
  readonly path: string[] | null;
  readonly minutes: number | null;
  /** Everything he did, in order: for replays and for counting. */
  readonly steps: Step[];
}

export function dijkstra(roads: readonly Road[], start: string, goal: string): Route {
  for (const r of roads) if (r.minutes < 0) throw new RangeError(`negative time on ${r.from}–${r.to}`);

  const label = new Map<string, number>([[start, 0]]);
  const cameFrom = new Map<string, string>();
  const settled = new Set<string>();
  const steps: Step[] = [];

  for (;;) {
    // The closest crossroad that is not settled yet. A binary heap makes this O(log n);
    // a plain scan is easier to read and fast enough for a city map.
    let current: string | null = null;
    for (const [node, minutes] of label) {
      if (!settled.has(node) && (current === null || minutes < label.get(current)!)) current = node;
    }
    if (current === null) break;

    settled.add(current);
    steps.push({kind: 'settle', node: current, minutes: label.get(current)!});
    if (current === goal) break;

    for (const road of roads) {
      const next = road.from === current ? road.to : road.to === current ? road.from : null;
      if (next === null || settled.has(next)) continue;
      const through = label.get(current)! + road.minutes;
      const was = label.get(next) ?? null;
      if (was === null || through < was) {
        label.set(next, through);
        cameFrom.set(next, current);
        steps.push({kind: 'label', node: next, minutes: through, was, via: current});
      }
    }
  }

  if (!settled.has(goal)) return {path: null, minutes: null, steps};
  const path = [goal];
  while (path[0] !== start) path.unshift(cameFrom.get(path[0])!);
  return {path, minutes: label.get(goal)!, steps};
}

/** Total minutes of a route you picked yourself, or null if two of its crossroads are not connected. */
export function routeMinutes(roads: readonly Road[], path: readonly string[]): number | null {
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const road = roads.find(r => (r.from === path[i - 1] && r.to === path[i]) || (r.to === path[i - 1] && r.from === path[i]));
    if (!road) return null;
    total += road.minutes;
  }
  return total;
}
