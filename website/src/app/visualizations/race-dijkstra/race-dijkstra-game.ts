import {afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild} from '@angular/core';
import {type RaceStats, RaceDijkstra} from '@visualizations/dijkstra/race-dijkstra';
import {Analytics} from '../../core/analytics';

type Tone = 'muted' | 'yellow' | 'green';

/** Angular host for the "Race Dijkstra" engine: the city on the left, the score panel on the right. */
@Component({
  selector: 'onyx-race-dijkstra-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './race-dijkstra-game.html',
  styleUrl: '../game-layout.css',
})
export class RaceDijkstraGame {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('board');
  private readonly analytics = inject(Analytics);
  private game?: RaceDijkstra;

  protected readonly stats = signal<RaceStats | null>(null);
  protected readonly note = signal<string | null>(null);

  protected readonly hint = computed<{text: string; tone: Tone}>(() => {
    const s = this.stats();
    if (!s || !s.arrived) return {text: 'Нажимай перекрёстки от «ты» до дома. Последний нажми ещё раз, чтобы отменить.', tone: 'muted'};
    if (s.hisMinutes === null) return {text: `Доехал за ${s.yourMinutes} мин. Теперь пусти Дейкстру.`, tone: 'muted'};
    const lost = s.yourMinutes - s.hisMinutes;
    return lost <= 0
      ? {text: 'Ничья с Дейкстрой: ты нашёл самый быстрый путь. Жми «Новые пробки».', tone: 'green'}
      : {text: `Он быстрее на ${lost} мин. Сбрось маршрут и поищи ещё.`, tone: 'yellow'};
  });

  constructor() {
    afterNextRender(() => {
      this.game = new RaceDijkstra(this.canvas().nativeElement, {
        storage: localStorage,
        onStats: stats => {
          this.stats.set(stats);
          this.note.set(null);
        },
      });
    });
    inject(DestroyRef).onDestroy(() => this.game?.destroy());
  }

  protected run(): void {
    this.game?.run();
    const s = this.stats();
    this.analytics.track('game_run', {game: 'dijkstra', arrived: s?.arrived ? 1 : 0, minutes: s?.yourMinutes ?? 0});
  }

  protected clear(): void {
    this.game?.clearRoute();
  }

  protected traffic(): void {
    this.game?.newTraffic();
  }

  protected async share(): Promise<void> {
    const s = this.stats();
    const text = `Я сыграл против Дейкстры ${s?.rounds ?? 0} раз и сравнял счёт в ${s?.wins ?? 0}. Сможешь лучше?`;
    const url = location.href;
    this.analytics.track('game_share', {game: 'dijkstra', wins: s?.wins ?? 0});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Обгони Дейкстру', text, url});
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
