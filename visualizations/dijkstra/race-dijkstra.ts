/**
 * "Race Dijkstra": a canvas game around the real implementation in algorithms/graphs/dijkstra.
 * Framework-free: the website wraps it in a component and renders the stats itself.
 *
 * You tap crossroads to drive from "you" to home; every road shows its minutes.
 * Then Dijkstra replays his search and shows his route. Find one as fast as his and you win the round.
 * "New traffic" re-rolls the minutes.
 */
import {dijkstra, type Road, type Route, routeMinutes} from '#algorithms/graphs/dijkstra/dijkstra';

export interface RaceStats {
  /** Minutes of your route so far. */
  readonly yourMinutes: number;
  /** True once your route reaches home. */
  readonly arrived: boolean;
  /** His best time, shown only after he has driven. */
  readonly hisMinutes: number | null;
  readonly wins: number;
  readonly rounds: number;
}

export interface RaceOptions {
  onStats(stats: RaceStats): void;
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
}

// Map in virtual units; the canvas scales it to its width.
const VW = 600, VH = 760;
const NODES: Record<string, [number, number]> = {
  you: [80, 690], a: [70, 470], b: [95, 235], c: [230, 85], d: [255, 385], e: [320, 600],
  f: [370, 235], g: [490, 430], h: [535, 645], i: [410, 75], home: [535, 120],
};
const LINKS: [string, string][] = [
  ['you', 'a'], ['you', 'e'], ['a', 'b'], ['a', 'd'], ['b', 'c'], ['b', 'd'], ['c', 'i'], ['c', 'f'],
  ['d', 'f'], ['d', 'e'], ['e', 'h'], ['e', 'g'], ['f', 'g'], ['f', 'home'], ['g', 'home'], ['g', 'h'],
  ['i', 'home'], ['i', 'f'],
];
const STATS_KEY = 'onyx.dijkstra.score';

const COLOR = {
  road: '#262f3c', jam: '#4a1f25', lane: '#3a4452', node: '#1b2330', nodeEdge: '#4a5566',
  tag: '#0e141c', text: '#eef2f6', muted: '#8d97a5', yours: '#58c7ff', his: '#6dd36b',
  settled: '#ffd75e', red: '#ff5c5c', ink: '#0b1119',
} as const;

type Replay = {shown: number; timer: number; done: boolean};

export class RaceDijkstra {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly resizeObserver: ResizeObserver;
  private roads: Road[] = [];
  private jams = new Set<string>();
  private best!: Route;
  private route: string[] = ['you'];
  private replay: Replay | null = null;
  private scale = 0;
  private wins: number;
  private rounds: number;
  private scored = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly options: RaceOptions) {
    this.ctx = canvas.getContext('2d')!;
    const saved = (options.storage?.getItem(STATS_KEY) ?? '0/0').split('/').map(Number);
    this.wins = saved[0] || 0;
    this.rounds = saved[1] || 0;
    canvas.style.aspectRatio = `${VW} / ${VH}`;
    canvas.addEventListener('pointerdown', this.onDown);
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement!);
    this.newTraffic();
  }

  /** Re-rolls road minutes: about distance / 60, plus noise, and three random jams that triple a road. */
  newTraffic(): void {
    this.stopReplay();
    const jammed = new Set<number>();
    while (jammed.size < 3) jammed.add(Math.floor(Math.random() * LINKS.length));
    this.jams.clear();
    this.roads = LINKS.map(([from, to], i) => {
      const [x1, y1] = NODES[from], [x2, y2] = NODES[to];
      const base = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / 60) + Math.floor(Math.random() * 3) - 1);
      if (jammed.has(i)) this.jams.add(`${from}-${to}`);
      return {from, to, minutes: jammed.has(i) ? base * 3 : base};
    });
    this.best = dijkstra(this.roads, 'you', 'home');
    this.route = ['you'];
    this.scored = false;
    this.emit();
  }

  /** Clears your route, keeps the traffic. */
  clearRoute(): void {
    this.stopReplay();
    this.route = ['you'];
    this.scored = false;
    this.emit();
  }

  /** Replays his search label by label, then draws his route and scores the round. */
  run(): void {
    this.stopReplay();
    const total = this.best.steps.length;
    const tick = () => {
      const r = this.replay!;
      if (r.shown < total) {
        r.shown++;
        this.draw();
        r.timer = window.setTimeout(tick, this.best.steps[r.shown - 1].kind === 'settle' ? 260 : 120);
        return;
      }
      r.done = true;
      this.score();
      this.emit();
    };
    this.replay = {shown: 0, timer: 0, done: false};
    this.emit();
    tick();
  }

  destroy(): void {
    this.stopReplay();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('pointerdown', this.onDown);
  }

  // ── state ────────────────────────────────────────────────────────────────

  private get arrived(): boolean {
    return this.route.at(-1) === 'home';
  }

  private score(): void {
    if (this.scored || !this.arrived) return;
    this.scored = true;
    this.rounds++;
    if (routeMinutes(this.roads, this.route)! <= this.best.minutes!) this.wins++;
    this.options.storage?.setItem(STATS_KEY, `${this.wins}/${this.rounds}`);
  }

  private emit(): void {
    this.options.onStats({
      yourMinutes: routeMinutes(this.roads, this.route) ?? 0,
      arrived: this.arrived,
      hisMinutes: this.replay?.done ? this.best.minutes : null,
      wins: this.wins,
      rounds: this.rounds,
    });
    this.draw();
  }

  private stopReplay(): void {
    if (!this.replay) return;
    clearTimeout(this.replay.timer);
    this.replay = null;
  }

  private connected(a: string, b: string): boolean {
    return this.roads.some(r => (r.from === a && r.to === b) || (r.from === b && r.to === a));
  }

  // ── input ────────────────────────────────────────────────────────────────

  private readonly onDown = (e: PointerEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) / this.scale, y = (e.clientY - rect.top) / this.scale;
    let hit: string | null = null;
    for (const [id, [nx, ny]] of Object.entries(NODES)) if (Math.hypot(nx - x, ny - y) < 44) hit = id;
    if (!hit) return;
    const last = this.route.at(-1)!;
    if (hit === last && this.route.length > 1) this.route.pop();                     // undo
    else if (this.arrived || this.route.includes(hit) || !this.connected(last, hit)) return;
    else this.route.push(hit);
    if (this.replay?.done) this.stopReplay();
    this.scored = false;
    this.emit();
  };

  // ── drawing ──────────────────────────────────────────────────────────────

  private resize(): void {
    const width = this.canvas.parentElement!.clientWidth;
    if (width === this.scale * VW) return;
    const dpr = window.devicePixelRatio || 1;
    this.scale = width / VW;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(VH * this.scale * dpr);
    this.ctx.setTransform(dpr * this.scale, 0, 0, dpr * this.scale, 0, 0);
    this.draw();
  }

  private polyline(ids: readonly string[], color: string, width: number, dash: number[] = []): void {
    const c = this.ctx;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.setLineDash(dash);
    c.beginPath();
    ids.forEach((id, i) => (i ? c.lineTo(...NODES[id]) : c.moveTo(...NODES[id])));
    c.stroke();
    c.setLineDash([]);
  }

  private pill(x: number, y: number, text: string, fill: string, ink: string, size = 20): void {
    const c = this.ctx;
    c.font = `800 ${size}px "Cascadia Mono", Consolas, monospace`;
    const w = c.measureText(text).width + 16;
    c.fillStyle = fill;
    c.beginPath();
    c.roundRect(x - w / 2, y - size / 2 - 5, w, size + 10, 9);
    c.fill();
    c.fillStyle = ink;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, x, y + 1);
  }

  private draw(): void {
    if (!this.scale) return;
    const c = this.ctx;
    c.clearRect(0, 0, VW, VH);

    for (const r of this.roads) this.polyline([r.from, r.to], this.jams.has(`${r.from}-${r.to}`) ? COLOR.jam : COLOR.road, 22);

    // his search so far: labels and settled crossroads
    const labels = new Map<string, number>();
    const settled = new Set<string>();
    if (this.replay) {
      for (const s of this.best.steps.slice(0, this.replay.shown)) {
        labels.set(s.node, s.minutes);
        if (s.kind === 'settle') settled.add(s.node);
      }
    }
    if (this.replay?.done && this.best.path) this.polyline(this.best.path, COLOR.his, 12);
    if (this.route.length > 1) this.polyline(this.route, COLOR.yours, 7, [14, 10]);

    for (const r of this.roads) {
      const [x1, y1] = NODES[r.from], [x2, y2] = NODES[r.to];
      const jam = this.jams.has(`${r.from}-${r.to}`);
      this.pill((x1 + x2) / 2, (y1 + y2) / 2, `${r.minutes}`, jam ? COLOR.red : COLOR.tag, jam ? COLOR.ink : COLOR.muted, 18);
    }

    const last = this.route.at(-1)!;
    for (const [id, [x, y]] of Object.entries(NODES)) {
      const special = id === 'you' || id === 'home';
      const next = !this.arrived && id !== last && !this.route.includes(id) && this.connected(last, id);
      c.beginPath();
      c.arc(x, y, special ? 26 : 17, 0, Math.PI * 2);
      c.fillStyle = id === 'you' ? COLOR.yours : id === 'home' ? COLOR.his : settled.has(id) ? '#3a3410' : COLOR.node;
      c.fill();
      c.lineWidth = 4;
      c.strokeStyle = settled.has(id) ? COLOR.settled : next ? COLOR.yours : special ? COLOR.ink : COLOR.nodeEdge;
      c.stroke();
      if (special) {
        c.fillStyle = COLOR.ink;
        c.font = '900 15px "Segoe UI", system-ui, sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText(id === 'you' ? 'ты' : 'дом', x, y + 1);
      }
      const label = labels.get(id);
      if (label !== undefined) this.pill(x, y - 42, `${label}`, COLOR.tag, settled.has(id) ? COLOR.settled : COLOR.text, 20);
    }
  }
}
