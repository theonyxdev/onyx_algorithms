import {afterRenderEffect, ChangeDetectionStrategy, Component, computed, type ElementRef, inject, signal, viewChild} from '@angular/core';
import {toSignal} from '@angular/core/rxjs-interop';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {map} from 'rxjs';
import {Catalog} from '../../core/catalog';
import {type CatalogQuery, isFiltered, queryFromParams, queryToParams, type SortKey} from '../../core/catalog-query';
import {AlgorithmCard} from './algorithm-card';
import {HeroBoard} from './hero-board';
import {UpcomingCard} from './upcoming-card';

/** «1 персонаж», «3 персонажа», «5 персонажей». */
export function characters(n: number): string {
  const mod10 = n % 10, mod100 = n % 100;
  const word = mod10 === 1 && mod100 !== 11 ? 'персонаж'
    : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14) ? 'персонажа' : 'персонажей';
  return `${n} ${word}`;
}

@Component({
  selector: 'onyx-home',
  imports: [RouterLink, HeroBoard, AlgorithmCard, UpcomingCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly catalog = inject(Catalog);
  private readonly router = inject(Router);

  /** The catalog state lives in the URL (?q=&cat=&p=&d=&sort=), so a filtered catalog can be shared as a link. */
  protected readonly query = toSignal(
    inject(ActivatedRoute).queryParamMap.pipe(map(params => queryFromParams(name => params.get(name), this.catalog.taxonomy))),
    {requireSync: true},
  );
  protected readonly results = computed(() => this.catalog.query(this.query()));
  protected readonly filtered = computed(() => isFiltered(this.query()));
  /** How many of the extra filters (paradigm, difficulty) are on: shown on the folded "Ещё" button. */
  protected readonly extraOn = computed(() => (this.query().paradigm ? 1 : 0) + (this.query().difficulty ? 1 : 0));

  /** Extra filters start folded on phones and open on wide screens, or open whenever one of them is on. */
  protected readonly moreOpen = signal(
    typeof matchMedia === 'function' && matchMedia('(min-width: 901px)').matches,
  );

  protected readonly sorts = computed(() => [
    {key: 'number' as SortKey, title: 'по номеру'},
    {key: 'title' as SortKey, title: 'по названию'},
    // Sorting by difficulty means nothing while every character has the same one.
    ...(this.catalog.difficulties.length > 1 ? [{key: 'difficulty' as SortKey, title: 'по сложности'}] : []),
  ]);

  protected readonly characters = characters;

  private readonly searchBox = viewChild.required<ElementRef<HTMLInputElement>>('searchBox');
  private readonly categoryRow = viewChild<ElementRef<HTMLElement>>('categoryRow');

  constructor() {
    // The box shows the URL's search, but never while someone types in it: a slower navigation
    // for "a" must not overwrite "ab". Reset and links still clear it, because they move the focus away.
    afterRenderEffect(() => {
      const value = this.query().q;
      const box = this.searchBox().nativeElement;
      if (box.value !== value && box.ownerDocument.activeElement !== box) box.value = value;
    });
    // A link like /?cat=math may pick a chip that sits off the edge of the phone's chip row: slide the row
    // (only the row, never the page) so the chosen one is visible.
    afterRenderEffect(() => {
      this.query().category;
      const row = this.categoryRow()?.nativeElement;
      const on = row?.querySelector<HTMLElement>('.on');
      if (!row || !on) return;
      const left = on.offsetLeft - row.offsetLeft;
      if (left < row.scrollLeft || left + on.offsetWidth > row.scrollLeft + row.clientWidth) {
        row.scrollTo({left: left - 16, behavior: 'smooth'});
      }
    });
  }

  protected readonly steps = [
    {title: 'Обзор', text: 'Как он думает: идея без воды, где силён и где ошибается.'},
    {title: 'Играть', text: 'Игра против персонажа: обгони, спрячься, обмани. Работает с телефона.'},
    {title: 'Код', text: 'Короткая реализация на TypeScript и Python с разбором по шагам и тестами.'},
  ];

  protected set(patch: Partial<CatalogQuery>): void {
    void this.router.navigate([], {
      queryParams: queryToParams({...this.query(), ...patch}),
      fragment: 'series',
      replaceUrl: true,
      // Typing in the search must not throw the page back to the top.
      scroll: 'manual',
    });
  }

  /** Clicking the chip that is already on turns it off. */
  protected toggle(field: 'category' | 'paradigm' | 'difficulty', id: string): void {
    this.set({[field]: this.query()[field] === id ? null : id});
  }

  protected search(event: Event): void {
    this.set({q: (event.target as HTMLInputElement).value});
  }

  protected sortBy(event: Event): void {
    this.set({sort: (event.target as HTMLSelectElement).value as SortKey});
  }

  protected reset(): void {
    this.searchBox().nativeElement.value = '';
    this.set({q: '', category: null, paradigm: null, difficulty: null});
  }

  protected toggleMore(event: Event): void {
    this.moreOpen.set((event.target as HTMLDetailsElement).open);
  }
}
