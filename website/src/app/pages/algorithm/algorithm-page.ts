import {ChangeDetectionStrategy, Component, computed, effect, inject, input} from '@angular/core';
import {Title} from '@angular/platform-browser';
import {Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {Catalog} from '../../core/catalog';
import {Avatar} from '../../ui/avatar';

/** Shell of one algorithm: character header, Обзор / Играть / Код tabs, and the active tab below. */
@Component({
  selector: 'onyx-algorithm-page',
  imports: [Avatar, RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './algorithm-page.html',
  styleUrl: './algorithm-page.css',
})
export class AlgorithmPage {
  readonly slug = input.required<string>();

  private readonly catalog = inject(Catalog);
  private readonly router = inject(Router);
  private readonly title = inject(Title);

  protected readonly algorithm = computed(() => this.catalog.bySlug(this.slug()));
  protected readonly categoryTitle = computed(() => this.catalog.categoryTitle(this.algorithm()?.category ?? ''));
  protected readonly onPlay = computed(() => this.router.url.endsWith('/play'));

  constructor() {
    // The route's canMatch guard lets only catalog slugs in, so the algorithm is always there.
    effect(() => {
      const a = this.algorithm();
      if (a) this.title.setTitle(`${a.title}: ${a.character} · Алгоритмы-персонажи`);
    });
  }
}
