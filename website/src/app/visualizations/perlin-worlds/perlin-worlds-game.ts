import {afterNextRender, ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, signal, viewChild} from '@angular/core';
import {buildWorld, DEFAULT_OCTAVES, parseSeed, randomSeed} from '@visualizations/perlin/perlin-worlds';
import {Analytics} from '../../core/analytics';

const RECORD_KEY = 'onyx.perlin.record';
const SIZE = 256;

interface WorldRecord {
  peak: number;
  seed: number;
}

function loadRecord(): WorldRecord | null {
  try {
    const r = JSON.parse(localStorage.getItem(RECORD_KEY) ?? '');
    return Number.isInteger(r.peak) && Number.isInteger(r.seed) ? r : null;
  } catch {
    return null;
  }
}

function seedFromUrl(): number | null {
  return parseSeed(new URLSearchParams(location.search).get('seed') ?? '');
}

/** "Perlin worlds": type a seed, get a world. Find the highest mountain. */
@Component({
  selector: 'onyx-perlin-worlds-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './perlin-worlds-game.html',
  styleUrls: ['../game-layout.css', './perlin-worlds-game.css'],
})
export class PerlinWorldsGame {
  private readonly analytics = inject(Analytics);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('map');
  private readonly ready = signal(false);

  protected readonly defaultOctaves = DEFAULT_OCTAVES;
  protected readonly seed = signal(seedFromUrl() ?? 2026);
  protected readonly seedText = signal(String(this.seed()));
  protected readonly octaves = signal(DEFAULT_OCTAVES);
  protected readonly record = signal(loadRecord());
  protected readonly note = signal<string | null>(null);

  protected readonly world = computed(() => buildWorld(this.seed(), SIZE, this.octaves()));
  protected readonly counts = computed(() => this.octaves() === DEFAULT_OCTAVES);

  constructor() {
    afterNextRender(() => this.ready.set(true));
    effect(() => {
      const w = this.world();
      if (!this.ready()) return;
      const ctx = this.canvas().nativeElement.getContext('2d')!;
      ctx.putImageData(new ImageData(new Uint8ClampedArray(w.pixels), w.size, w.size), 0, 0);
    });
  }

  protected readonly message = computed(() => {
    const w = this.world(), r = this.record();
    if (!this.counts()) return {text: `Слоёв ${this.octaves()}: смотри, как меняется рельеф. Рекорд считается на ${DEFAULT_OCTAVES} слоях.`, tone: 'muted'};
    if (r && r.seed === w.seed) return {text: `Это твой рекорд: ${r.peak} м.`, tone: 'green'};
    if (!r) return {text: `Здесь гора ${w.peak} м. Найди сид, где выше: впиши любое число или брось кубик.`, tone: 'muted'};
    return {text: `${w.peak} м. Твой рекорд ${r.peak} м, сид ${r.seed}.`, tone: 'muted'};
  });

  protected input(text: string): void {
    this.seedText.set(text);
    const s = parseSeed(text);
    if (s !== null) this.show(s);
  }

  protected roll(): void {
    const s = randomSeed();
    this.seedText.set(String(s));
    this.show(s);
  }

  protected setOctaves(value: string): void {
    this.octaves.set(Number(value));
  }

  private show(seed: number): void {
    this.seed.set(seed);
    this.note.set(null);
    const url = new URL(location.href);
    url.searchParams.set('seed', String(seed));
    history.replaceState(history.state, '', url);
    const w = this.world();
    if (this.counts()) {
      const r = this.record();
      if (!r || w.peak > r.peak) {
        this.record.set({peak: w.peak, seed});
        localStorage.setItem(RECORD_KEY, JSON.stringify(this.record()));
      }
      this.analytics.track('game_run', {game: 'perlin', peak: w.peak});
    }
  }

  protected async share(): Promise<void> {
    const r = this.record() ?? {peak: this.world().peak, seed: this.seed()};
    const url = new URL(location.href);
    url.searchParams.set('seed', String(r.seed));
    const text = `Мой мир из шума Перлина: гора ${r.peak} м, сид ${r.seed}. Найдёшь выше?`;
    this.analytics.track('game_share', {game: 'perlin', peak: r.peak});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Миры из шума Перлина', text, url: url.href});
      } else {
        await navigator.clipboard.writeText(`${text} ${url.href}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
