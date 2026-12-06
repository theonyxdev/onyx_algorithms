import {ChangeDetectionStrategy, Component, computed, effect, inject, input} from '@angular/core';
import {Title} from '@angular/platform-browser';
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {Catalog} from '../../core/catalog';
import {Avatar} from '../../ui/avatar';
import {AlgorithmCard} from '../home/algorithm-card';

/** Shell of one algorithm: character header, Обзор / Играть / Код tabs, and the active tab below. */
@Component({
  selector: 'onyx-algorithm-page',
  imports: [Avatar, AlgorithmCard, RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './algorithm-page.html',
  styleUrl: './algorithm-page.css',
})
export class AlgorithmPage {
  readonly slug = input.required<string>();

  protected readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly title = inject(Title);

  protected readonly algorithm = computed(() => this.catalog.bySlug(this.slug()));
  /** The first category is the main one: it goes into the breadcrumbs. */
  protected readonly mainCategory = computed(() => this.algorithm()?.categories[0] ?? null);
  /**
   * Characters that share categories or paradigms. When nobody does, the neighbours in the series instead,
   * under a different heading: the two kinds are never mixed under "Похожие".
   */
  protected readonly related = computed(() => {
    const a = this.algorithm();
    if (!a) return {title: '', items: []};
    const {items, related} = this.catalog.related(a);
    return related
      ? {title: 'Похожие персонажи', items: items.slice(0, related)}
      : {title: 'Другие персонажи серии', items};
  });
  protected readonly onPlay = computed(() => this.router.url.endsWith('/play'));

  constructor() {
    // The route's canMatch guard lets only catalog slugs in, so the algorithm is always there.
    effect(() => {
      const a = this.algorithm();
      if (a) this.title.setTitle(`${a.title}: ${a.character} · Алгоритмы-персонажи`);
    });
  }
}
