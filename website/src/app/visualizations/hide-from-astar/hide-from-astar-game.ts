import {afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, signal, viewChild} from '@angular/core';
import {type GameStats, HideFromAstar} from '@visualizations/astar/hide-from-astar';
import {Analytics} from '../../core/analytics';

const HINTS: Record<GameStats['hint'], {text: string; tone: 'muted' | 'yellow'}> = {
  'ok': {text: 'Он всё равно идёт к тебе. Ставь стены хитрее.', tone: 'muted'},
  'sweating': {text: 'Он вспотел. Это уже серьёзная ловушка.', tone: 'yellow'},
  'walled-in': {text: 'Замуровался, так нечестно. Оставь ему дорогу.', tone: 'yellow'},
  'wall-limit': {text: 'Стены кончились. Убери лишние и поставь хитрее.', tone: 'yellow'},
};

/** Angular host for the framework-free "Hide from A*" engine: board on the left, score panel on the right. */
@Component({
  selector: 'onyx-hide-from-astar-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hide-from-astar-game.html',
  styleUrl: './hide-from-astar-game.css',
})
export class HideFromAstarGame {
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('board');
  private game?: HideFromAstar;
  private readonly analytics = inject(Analytics);

  protected readonly stats = signal<GameStats | null>(null);
  protected readonly note = signal<string | null>(null);
  protected readonly hint = computed(() => {
    const s = this.stats();
    return s ? HINTS[s.hint] : null;
  });

  constructor() {
    afterNextRender(() => {
      this.game = new HideFromAstar(this.canvas().nativeElement, {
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
    if (s) this.analytics.track('game_run', {game: 'astar', checked: s.checked, best: s.best, walls: s.walls});
  }

  protected reset(): void {
    this.game?.reset();
  }

  protected async share(): Promise<void> {
    const text = `Я заставил A* проверить ${this.stats()?.best ?? 0} клеток. Побьёшь?`;
    const url = location.href;
    this.analytics.track('game_share', {game: 'astar', best: this.stats()?.best ?? 0});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Спрячься от A*', text, url});
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
