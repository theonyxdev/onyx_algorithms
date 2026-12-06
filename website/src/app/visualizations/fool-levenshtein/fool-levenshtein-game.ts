import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {DICTIONARY, judge, MAX_EDITS, pickTarget} from '@visualizations/levenshtein/fool-levenshtein';
import {Analytics} from '../../core/analytics';

const WINS_KEY = 'onyx.levenshtein.wins';

/** 1 правка, 2 правки, 5 правок, 21 правка. */
function edits(n: number): string {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'правка';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'правки';
  return 'правок';
}

/** "Fool Levenshtein": type the word with a typo so that he guesses another one. Drawn by Angular, judged by the engine. */
@Component({
  selector: 'onyx-fool-levenshtein-game',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fool-levenshtein-game.html',
  styleUrls: ['../game-layout.css', './fool-levenshtein-game.css'],
})
export class FoolLevenshteinGame {
  private readonly analytics = inject(Analytics);
  private readonly wonOn = new Set<string>();

  protected readonly maxEdits = MAX_EDITS;
  protected readonly dictionarySize = DICTIONARY.length;
  protected readonly target = signal(pickTarget());
  protected readonly typed = signal('');
  protected readonly wins = signal(Number(localStorage.getItem(WINS_KEY) ?? 0));
  protected readonly note = signal<string | null>(null);

  protected readonly round = computed(() => judge(this.target(), this.typed()));
  protected readonly guessWord = computed(() => this.round().guesses[0]?.word ?? '');
  /** Table rows with their letters, ready for the template. */
  protected readonly grid = computed(() => {
    const {table, typed} = this.round();
    const word = [...this.guessWord()];
    const letters = [...typed];
    return {
      header: word,
      rows: table.map((cells, i) => ({letter: i ? letters[i - 1] : '', cells})),
    };
  });

  protected readonly hint = computed(() => {
    const v = this.round().verdict;
    switch (v.kind) {
      case 'empty': return {text: 'Напиши это слово с опечаткой.', tone: 'muted'};
      case 'same': return {text: 'Это без ошибок. Нужна опечатка.', tone: 'muted'};
      case 'too-far': return {text: `${v.edits} ${edits(v.edits)}, это уже не опечатка. Максимум ${MAX_EDITS}.`, tone: 'yellow'};
      case 'he-wins': return {text: `Не обманул: он понял, что ты хотел «${this.target()}».`, tone: 'yellow'};
      case 'you-win': return {text: `Обманул! Он думает, что ты хотел «${v.guess}».`, tone: 'green'};
    }
  });

  protected input(value: string): void {
    this.typed.set(value);
    this.note.set(null);
    const v = this.round().verdict;
    if (v.kind === 'you-win' && !this.wonOn.has(this.target())) {
      this.wonOn.add(this.target());
      this.wins.update(n => n + 1);
      localStorage.setItem(WINS_KEY, String(this.wins()));
      this.analytics.track('game_run', {game: 'levenshtein', result: 'win', edits: v.edits});
    }
  }

  protected next(): void {
    if (this.typed()) this.analytics.track('game_run', {game: 'levenshtein', result: this.round().verdict.kind});
    this.target.set(pickTarget(this.target()));
    this.typed.set('');
  }

  protected async share(): Promise<void> {
    const text = `Я обманул Левенштейна ${this.wins()} раз: он не понял, что я хотел написать. Сможешь?`;
    const url = location.href;
    this.analytics.track('game_share', {game: 'levenshtein', wins: this.wins()});
    try {
      if (navigator.share) {
        await navigator.share({title: 'Обмани Левенштейна', text, url});
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`);
        this.note.set('Ссылка скопирована');
      }
    } catch {
      // The share sheet was closed: nothing to do.
    }
  }
}
