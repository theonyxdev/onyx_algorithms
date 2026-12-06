/**
 * A* on a grid — the enemy who already knows the way.
 *
 * For every cell on the search frontier it adds up
 *   g — steps walked from the start (exact)
 *   h — steps roughly left to the goal (a guess that ignores walls)
 * and always expands the cell with the smallest g + h.
 *
 * The visualization in visualizations/astar imports this very file.
 */

export type Cell = readonly [x: number, y: number];

export interface Grid {
  readonly cols: number;
  readonly rows: number;
  isWall(x: number, y: number): boolean;
}

export interface SearchResult {
  /** Start-to-goal cells, or null when the goal is walled off. */
  readonly path: Cell[] | null;
  /** Every cell the search had to check, in the order it checked them. */
  readonly checked: Cell[];
}

const DIRECTIONS: readonly Cell[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const key = ([x, y]: Cell): string => `${x},${y}`;
const same = (a: Cell, b: Cell): boolean => a[0] === b[0] && a[1] === b[1];

/** Manhattan distance: how many steps it would take if there were no walls. Never overestimates. */
export function heuristic(a: Cell, b: Cell): number {
  return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

/** Cells up, down, left and right that are inside the grid and not a wall. */
export function* neighbours(grid: Grid, [x, y]: Cell): Generator<Cell> {
  for (const [dx, dy] of DIRECTIONS) {
    const nx = x + dx;
    const ny = y + dy;
    const inside = nx >= 0 && ny >= 0 && nx < grid.cols && ny < grid.rows;
    if (inside && !grid.isWall(nx, ny)) yield [nx, ny];
  }
}

export function astar(grid: Grid, start: Cell, goal: Cell): SearchResult {
  const walked = new Map<string, number>([[key(start), 0]]); // g
  const cameFrom = new Map<string, Cell>();
  const open: Cell[] = [start];
  const closed = new Set<string>();
  const checked: Cell[] = [];

  const score = (cell: Cell) => walked.get(key(cell))! + heuristic(cell, goal); // f = g + h

  while (open.length > 0) {
    // Smallest g + h wins; on a tie, the cell closer to the goal.
    // A plain scan keeps the idea visible; use a binary heap for large maps.
    let best = 0;
    for (let i = 1; i < open.length; i++) {
      const diff = score(open[i]) - score(open[best]) || heuristic(open[i], goal) - heuristic(open[best], goal);
      if (diff < 0) best = i;
    }
    const current = open.splice(best, 1)[0];
    if (closed.has(key(current))) continue;
    closed.add(key(current));
    checked.push(current);
    if (same(current, goal)) return {path: tracePath(cameFrom, start, goal), checked};

    for (const next of neighbours(grid, current)) {
      const g = walked.get(key(current))! + 1;
      if (g < (walked.get(key(next)) ?? Infinity)) {
        walked.set(key(next), g);
        cameFrom.set(key(next), current);
        open.push(next);
      }
    }
  }
  return {path: null, checked};
}

/** The "dumb" enemy for comparison: breadth-first, ring after ring in every direction. */
export function bfs(grid: Grid, start: Cell, goal: Cell): SearchResult {
  const cameFrom = new Map<string, Cell>();
  const seen = new Set<string>([key(start)]);
  const queue: Cell[] = [start];
  const checked: Cell[] = [];

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    checked.push(current);
    if (same(current, goal)) return {path: tracePath(cameFrom, start, goal), checked};
    for (const next of neighbours(grid, current)) {
      if (seen.has(key(next))) continue;
      seen.add(key(next));
      cameFrom.set(key(next), current);
      queue.push(next);
    }
  }
  return {path: null, checked};
}

function tracePath(cameFrom: Map<string, Cell>, start: Cell, goal: Cell): Cell[] {
  const path: Cell[] = [goal];
  while (!same(path[0], start)) path.unshift(cameFrom.get(key(path[0]))!);
  return path;
}

/** Builds a grid from rows of text: `#` wall, `E` enemy (start), `Y` you (goal). */
export function parseGrid(rows: readonly string[]): {grid: Grid; start: Cell; goal: Cell} {
  const find = (ch: string): Cell => {
    const y = rows.findIndex(row => row.includes(ch));
    if (y < 0) throw new Error(`no "${ch}" on the map`);
    return [rows[y].indexOf(ch), y];
  };
  const grid: Grid = {cols: rows[0].length, rows: rows.length, isWall: (x, y) => rows[y][x] === '#'};
  return {grid, start: find('E'), goal: find('Y')};
}
