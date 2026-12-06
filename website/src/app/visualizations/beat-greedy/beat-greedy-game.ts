import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {judge, pickRound} from '@visualizations/greedy/beat-greedy';
import {Analytics} from '../../core/analytics';

const SCORE_KEY = 'onyx.greedy.score';

/** 1 монета, 2 монеты, 5 монет, 21 монета. */
export function coinsWord(n: number): string {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'монета';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'монеты';
  return 'монет';
}

interface Score {
  wins: number;
  rounds: number;
}

function loadScore(): Score {
  try {
    const s = JSON.parse(localStorage.getItem(SCORE_KEY) ?? '');
    if (Number.isInteger(s.wins) && Number.isInteger(s.rounds)) return s;
  } catch {
    // No score yet.
  }
  return {wins: 0, rounds: 0};
}

/** "Beat Greedy": count out the change with fewer coins than he does. Drawn by Angular, judged by the engine. */
@Component({
  selector: 'onyx-beat-greedy-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './beat-greedy-game.html',
  styleUrls: ['../game-layout.css', './beat-greedy-game.css'],
})
export class BeatGreedyGame {
  private readonly analytics = inject(Analytics);
  private scored = false;

  protected readonly coinsWord = coinsWord;
  protected readonly round = signal(pickRound());
  protected readonly picked = signal<number[]>([]);
  protected readonly score = signal(loadScore());
  protected readonly note = signal<string | null>(null);

  protected readonly coins = computed(() => [...this.round().set.coins].sort((a, b) => b - a));
  protected readonly sum = computed(() => this.picked().reduce((s, c) => s + c, 0));
  protected readonly verdict = computed(() => judge(this.round(), this.picked()));
  protected readonly done = computed(() => !['short', 'over'].includes(this.verdict().kind));
  protected readonly progress = computed(() => Math.min(100, (this.sum() / this.round().amount) * 100));

  protected readonly message = computed(() => {
    const v = this.verdict();
    switch (v.kind) {
      case 'short': return this.picked().length
        ? {text: `Ещё ${v.missing}.`, tone: 'muted'}
        : {text: `Отсчитай ${this.round().amount}: нажимай на монеты.`, tone: 'muted'};
      case 'over': return {text: `Перебор на ${v.extra}. Убери монету: нажми на неё.`, tone: 'yellow'};
      case 'you-win': return {text: `Победа! У тебя ${v.yours} ${coinsWord(v.yours)}, у Жадного ${v.his}.`, tone: 'green'};
      case 'draw': return v.greedyWasRight
        ? {text: `Ничья: тут Жадный прав, меньше ${v.yours} ${coinsWord(v.yours)} не бывает.`, tone: 'yellow'}
        : {text: `Ничья, ${v.yours} ${coinsWord(v.yours)}. Но можно меньше, попробуй ещё.`, tone: 'yellow'};
      case 'he-wins': return {text: `Жадный выдал ${v.his} ${coinsWord(v.his)}, а у тебя ${v.yours}.`, tone: 'red'};
    }
  });

  protected add(coin: number): void {
    if (this.done()) return;
    this.picked.update(p => [...p, coin].sort((a, b) => b - a));
    this.note.set(null);
    this.settle();
  }

  protected remove(index: number): void {
    if (this.done()) return;
    this.picked.update(p => p.filter((_, i) => i !== index));
  }

  protected retry(): void {
    this.picked.set([]);
  }

  protected next(): void {
    this.round.set(pickRound(this.round()));
    this.picked.set([]);
    this.scored = false;
  }

  /** Counts the round once, the first time the change is exact. */
  private settle(): void {
    const v = this.verdict();
    if (!this.done() || this.scored) return;
    this.scored = true;
    this.score.update(s => ({wins: s.wins + (v.kind === 'you-win' ? 1 : 0), rounds: s.rounds + 1}));
    localStorage.setItem(SCORE_KEY, JSON.stringify(this.score()));
    this.analytics.track('game_run', {game: 'greedy', result: v.kind, amount: this.round().amount});
  }

  protected async share(): Promise<void> {
    const {wins, rounds} = this.score();
    const text = `Я обыграл Жадного ${wins} раз из ${rounds}: отсчитал сдачу меньшим числом монет. Сможешь?`;
    const url = location.href;
    this.analytics.track('game_share', {game: 'greedy', wins});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Обыграй Жадного', text, url});
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
