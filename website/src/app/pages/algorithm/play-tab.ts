import {NgComponentOutlet} from '@angular/common';
import {ChangeDetectionStrategy, Component, computed, inject, input, resource} from '@angular/core';
import {Catalog} from '../../core/catalog';
import {loadVisualization} from '../../visualizations/registry';

/** Loads the algorithm's game on demand, so the home page never downloads it. */
@Component({
  selector: 'onyx-play-tab',
  imports: [NgComponentOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (game.value(); as component) {
      <ng-container *ngComponentOutlet="component" />
    } @else if (game.isLoading()) {
      <p class="state">Загружаем игру…</p>
    } @else {
      <p class="state">У этого персонажа пока нет игры.</p>
    }
  `,
  styles: `
    :host { display: block; }
    .state { padding: 60px 0; color: var(--muted); text-align: center; }
  `,
})
export class PlayTab {
  readonly slug = input.required<string>();
  private readonly catalog = inject(Catalog);
  private readonly visualization = computed(() => this.catalog.bySlug(this.slug())?.visualization ?? null);

  protected readonly game = resource({
    params: () => this.visualization() ?? undefined,
    loader: ({params}) => loadVisualization(params),
  });
}
