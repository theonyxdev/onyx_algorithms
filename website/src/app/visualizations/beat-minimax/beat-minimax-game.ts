import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {type Game, lineOf, newGame, outcome, play} from '@visualizations/minimax/beat-minimax';
import {Analytics} from '../../core/analytics';

const SCORE_KEY = 'onyx.minimax.score';
const CELL_NAMES = ['левый верхний угол', 'верх', 'правый верхний угол', 'левый край', 'центр', 'правый край',
  'левый нижний угол', 'низ', 'правый нижний угол'];

interface Score {
  wins: number;
  draws: number;
  losses: number;
}

function loadScore(): Score {
  try {
    const s = JSON.parse(localStorage.getItem(SCORE_KEY) ?? '');
    if ([s.wins, s.draws, s.losses].every(Number.isInteger)) return s;
  } catch {
    // No score yet.
  }
  return {wins: 0, draws: 0, losses: 0};
}

/** "Beat Minimax": tic-tac-toe against him. Drawn by Angular, played by the engine. */
@Component({
  selector: 'onyx-beat-minimax-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './beat-minimax-game.html',
  styleUrls: ['../game-layout.css', './beat-minimax-game.css'],
})
export class BeatMinimaxGame {
  private readonly analytics = inject(Analytics);

  protected readonly youStart = signal(true);
  protected readonly game = signal<Game>(newGame(true));
  protected readonly showThoughts = signal(true);
  protected readonly score = signal(loadScore());
  protected readonly note = signal<string | null>(null);

  protected readonly outcome = computed(() => outcome(this.game()));
  protected readonly line = computed(() => new Set(lineOf(this.game()) ?? []));
  /** His score for each cell before his last move, or null where he did not consider it. */
  protected readonly thoughtAt = computed(() => {
    const map: (number | null)[] = Array(9).fill(null);
    for (const t of this.game().thoughts) map[t.cell] = t.score;
    return map;
  });

  protected readonly message = computed(() => {
    const g = this.game();
    switch (this.outcome()) {
      case 'you-win': return {text: 'Ты выиграл?! Такого быть не может. Напиши нам, это баг.', tone: 'green'};
      case 'he-wins': return {text: 'Он выиграл. Ты ошибся один раз, и он это увидел.', tone: 'red'};
      case 'draw': return {text: 'Ничья. Это максимум: лучше с ним не сыграть никому.', tone: 'yellow'};
      case 'playing': return g.lastMove < 0
        ? {text: 'Твой ход: нажми на клетку.', tone: 'muted'}
        : {text: `Он перебрал ${g.games.toLocaleString('ru-RU')} партий и пошёл в ${CELL_NAMES[g.lastMove]}. Твой ход.`, tone: 'muted'};
    }
  });

  protected mark(cell: number): string {
    const c = this.game().board[cell];
    return c ?? '';
  }

  protected tap(cell: number): void {
    const before = this.game();
    const after = play(before, cell);
    if (after === before) return;
    this.game.set(after);
    this.note.set(null);
    const result = this.outcome();
    if (result !== 'playing') {
      this.score.update(s => ({
        wins: s.wins + (result === 'you-win' ? 1 : 0),
        draws: s.draws + (result === 'draw' ? 1 : 0),
        losses: s.losses + (result === 'he-wins' ? 1 : 0),
      }));
      localStorage.setItem(SCORE_KEY, JSON.stringify(this.score()));
      this.analytics.track('game_run', {game: 'minimax', result, first: this.youStart() ? 'you' : 'him'});
    }
  }

  protected restart(): void {
    this.game.set(newGame(this.youStart()));
  }

  protected toggleStart(): void {
    this.youStart.update(v => !v);
    this.restart();
  }

  protected async share(): Promise<void> {
    const {draws, losses} = this.score();
    const text = `Я сыграл с Минимаксом: ${draws} ничьих, ${losses} поражений и ни одной победы. Попробуй ты.`;
    const url = location.href;
    this.analytics.track('game_share', {game: 'minimax', draws, losses});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Обыграй Минимакса', text, url});
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
