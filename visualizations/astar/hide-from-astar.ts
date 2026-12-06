/**
 * "Hide from A*": a canvas game around the real implementation in algorithms/graphs/astar.
 * Framework-free: the website wraps it in a component and renders the stats itself.
 *
 * You draw walls, drag yourself or the enemy; A* re-plans on every change.
 * You cannot hide completely (the path must stay open) — the score is how many cells
 * you made him check.
 */
import {astar, bfs, type Cell, type Grid, type SearchResult} from '#algorithms/graphs/astar/astar';

export interface GameStats {
  /** Cells A* checked; the score. */
  readonly checked: number;
  /** Steps of his path to you, or null when you walled yourself in. */
  readonly pathSteps: number | null;
  /** What breadth-first search would have checked, for comparison. */
  readonly bfsChecked: number | null;
  readonly walls: number;
  readonly wallLimit: number;
  readonly best: number;
  readonly hint: 'ok' | 'sweating' | 'walled-in' | 'wall-limit';
}

export interface GameOptions {
  onStats(stats: GameStats): void;
  /** Where the best score is kept between visits. */
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
}

const COLS = 15;
const ROWS = 19;
const WALL_LIMIT = 45;
const SWEATING = 120;
const BEST_KEY = 'onyx.astar.best';

const COLOR = {
  cell: '#141a23', wall: '#4a5463', checked: '#4a1f25', path: '#ff5c5c',
  you: '#6dd36b', enemy: '#ff5c5c', eyeWhite: '#ffffff', ink: '#0b1119',
} as const;

const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];
const index = ([x, y]: Cell) => y * COLS + x;

type Drag = {kind: 'you' | 'enemy'} | {kind: 'paint'; adding: boolean; last: Cell};

export class HideFromAstar {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly walls = new Set<number>();
  private enemy: Cell = [2, 9];
  private you: Cell = [12, 9];
  private result!: SearchResult;
  private size = 0;
  private drag: Drag | null = null;
  private best: number;
  private hint: GameStats['hint'] = 'ok';
  private replay: {shown: number; step: number | null; timer: number} | null = null;
  private readonly resizeObserver: ResizeObserver;

  private readonly grid: Grid = {
    cols: COLS,
    rows: ROWS,
    isWall: (x, y) => this.walls.has(index([x, y])),
  };

  constructor(private readonly canvas: HTMLCanvasElement, private readonly options: GameOptions) {
    this.ctx = canvas.getContext('2d')!;
    this.best = Number(options.storage?.getItem(BEST_KEY) ?? 0);
    canvas.addEventListener('pointerdown', this.onDown);
    canvas.addEventListener('pointermove', this.onMove);
    canvas.addEventListener('pointerup', this.onUp);
    canvas.addEventListener('pointercancel', this.onUp);
    // The canvas keeps the board's proportions by itself, so redrawing never changes the layout.
    canvas.style.aspectRatio = `${COLS} / ${ROWS}`;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement!);
    this.reset();
  }

  /** Back to the starting map: a wall between you and him. */
  reset(): void {
    this.walls.clear();
    for (let y = 6; y <= 12; y++) this.walls.add(index([10, y]));
    this.enemy = [2, 9];
    this.you = [12, 9];
    this.update();
  }

  /** Replays the search cell by cell, then walks the enemy to you. */
  run(): void {
    if (!this.result.path) return;
    this.stopReplay();
    const total = this.result.checked.length;
    const perTick = Math.max(1, Math.ceil(total / 60));
    const tick = () => {
      const r = this.replay!;
      if (r.shown < total) r.shown = Math.min(total, r.shown + perTick);
      else if (r.step === null) r.step = 0;
      else if (r.step < this.result.path!.length - 1) r.step++;
      else { r.timer = window.setTimeout(() => this.stopReplay(), 900); this.draw(); return; }
      this.draw();
      r.timer = window.setTimeout(tick, r.step === null ? 25 : 70);
    };
    this.replay = {shown: 0, step: null, timer: 0};
    tick();
  }

  destroy(): void {
    this.stopReplay();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onDown);
    this.canvas.removeEventListener('pointermove', this.onMove);
    this.canvas.removeEventListener('pointerup', this.onUp);
    this.canvas.removeEventListener('pointercancel', this.onUp);
  }

  // ── state ────────────────────────────────────────────────────────────────

  private update(): void {
    this.stopReplay();
    this.result = astar(this.grid, this.enemy, this.you);
    const checked = this.result.checked.length;
    const reachable = this.result.path !== null;
    if (reachable && checked > this.best) {
      this.best = checked;
      this.options.storage?.setItem(BEST_KEY, String(checked));
    }
    if (this.hint !== 'wall-limit') {
      this.hint = !reachable ? 'walled-in' : checked >= SWEATING ? 'sweating' : 'ok';
    }
    this.options.onStats({
      checked,
      pathSteps: reachable ? this.result.path!.length - 1 : null,
      bfsChecked: reachable ? bfs(this.grid, this.enemy, this.you).checked.length : null,
      walls: this.walls.size,
      wallLimit: WALL_LIMIT,
      best: this.best,
      hint: this.hint,
    });
    this.hint = 'ok';
    this.draw();
  }

  private stopReplay(): void {
    if (!this.replay) return;
    clearTimeout(this.replay.timer);
    this.replay = null;
    this.draw();
  }

  // ── input ────────────────────────────────────────────────────────────────

  private cellAt(e: PointerEvent): Cell {
    const r = this.canvas.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) / this.size), Math.floor((e.clientY - r.top) / this.size)];
  }

  private inside([x, y]: Cell): boolean {
    return x >= 0 && y >= 0 && x < COLS && y < ROWS;
  }

  private readonly onDown = (e: PointerEvent) => {
    const cell = this.cellAt(e);
    this.canvas.setPointerCapture(e.pointerId);
    if (same(cell, this.you)) this.drag = {kind: 'you'};
    else if (same(cell, this.enemy)) this.drag = {kind: 'enemy'};
    else {
      this.drag = {kind: 'paint', adding: !this.walls.has(index(cell)), last: cell};
      this.paint(cell);
    }
  };

  private readonly onMove = (e: PointerEvent) => {
    const drag = this.drag;
    const cell = this.cellAt(e);
    if (!drag || !this.inside(cell)) return;
    if (drag.kind === 'paint') {
      // A fast swipe skips cells between two events: fill the gap.
      const [fx, fy] = drag.last;
      const steps = Math.max(Math.abs(cell[0] - fx), Math.abs(cell[1] - fy));
      for (let i = 1; i <= steps; i++) {
        this.paint([Math.round(fx + (cell[0] - fx) * i / steps), Math.round(fy + (cell[1] - fy) * i / steps)]);
      }
      drag.last = cell;
      return;
    }
    const other = drag.kind === 'you' ? this.enemy : this.you;
    if (this.walls.has(index(cell)) || same(cell, other)) return;
    if (drag.kind === 'you') this.you = cell; else this.enemy = cell;
    this.update();
  };

  private readonly onUp = () => { this.drag = null; };

  private paint(cell: Cell): void {
    const drag = this.drag;
    if (drag?.kind !== 'paint' || !this.inside(cell) || same(cell, this.you) || same(cell, this.enemy)) return;
    const id = index(cell);
    if (drag.adding === this.walls.has(id)) return;
    if (drag.adding && this.walls.size >= WALL_LIMIT) {
      this.hint = 'wall-limit';
      this.update();
      return;
    }
    if (drag.adding) this.walls.add(id); else this.walls.delete(id);
    this.update();
  }

  // ── drawing ──────────────────────────────────────────────────────────────

  private resize(): void {
    const width = this.canvas.parentElement!.clientWidth;
    if (width === this.size * COLS) return;
    const dpr = window.devicePixelRatio || 1;
    this.size = width / COLS;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(this.size * ROWS * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw();
  }

  private tile([x, y]: Cell, color: string, pad = 2, radius = 6): void {
    const s = this.size;
    this.ctx.fillStyle = color;
    this.ctx.beginPath();
    this.ctx.roundRect(x * s + pad, y * s + pad, s - pad * 2, s - pad * 2, radius);
    this.ctx.fill();
  }

  private draw(): void {
    if (!this.result) return;
    const {ctx, size: s, replay} = this;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) this.tile([x, y], this.walls.has(index([x, y])) ? COLOR.wall : COLOR.cell);
    }
    const checked = replay ? this.result.checked.slice(0, replay.shown) : this.result.checked;
    for (const cell of checked) this.tile(cell, COLOR.checked);

    const path = this.result.path;
    if (path && (!replay || replay.shown >= this.result.checked.length)) {
      ctx.strokeStyle = COLOR.path;
      ctx.lineWidth = Math.max(3, s / 8);
      ctx.lineCap = 'round';
      ctx.setLineDash([s / 3, s / 4]);
      ctx.beginPath();
      path.forEach(([x, y], i) => (i ? ctx.lineTo(x * s + s / 2, y * s + s / 2) : ctx.moveTo(x * s + s / 2, y * s + s / 2)));
      ctx.stroke();
      ctx.setLineDash([]);
    }

    this.drawYou();
    const enemyAt = replay?.step != null && path ? path[Math.min(replay.step, path.length - 1)] : this.enemy;
    this.drawEnemy(enemyAt);
  }

  private drawYou(): void {
    const {ctx, size: s} = this;
    const [x, y] = this.you;
    ctx.fillStyle = COLOR.you;
    ctx.beginPath();
    ctx.arc(x * s + s / 2, y * s + s / 2, s * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLOR.ink;
    ctx.font = `900 ${s * 0.36}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ты', x * s + s / 2, y * s + s / 2 + 1);
  }

  private drawEnemy(cell: Cell): void {
    const {ctx, size: s} = this;
    this.tile(cell, COLOR.enemy, 3, 8);
    for (const side of [-0.17, 0.17]) {
      const cx = cell[0] * s + s / 2 + side * s;
      const cy = cell[1] * s + s * 0.42;
      ctx.fillStyle = COLOR.eyeWhite;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = COLOR.ink;
      ctx.beginPath();
      ctx.arc(cx + s * 0.04, cy, s * 0.055, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
