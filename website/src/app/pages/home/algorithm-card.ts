import {ChangeDetectionStrategy, Component, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Catalog} from '../../core/catalog';
import type {Algorithm} from '../../core/catalog.model';
import {Avatar} from '../../ui/avatar';

@Component({
  selector: 'onyx-algorithm-card',
  imports: [Avatar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {'[style.--c]': 'algorithm().color'},
  template: `
    @let a = algorithm();
    <a class="cover" [routerLink]="['/', a.slug]" [attr.aria-label]="'#' + a.number + ' ' + a.title + ': ' + a.character"></a>
    <div class="top">
      <onyx-avatar [color]="a.color" [size]="58" />
      <span class="num">#{{ a.number }}</span>
    </div>
    <h3>{{ a.title }}</h3>
    <p class="character">{{ a.character }}</p>
    <p class="tagline">{{ a.tagline }}</p>
    <div class="chips">
      @for (id of a.categories; track id) { <span class="chip">{{ catalog.categoryTitle(id) }}</span> }
    </div>
    <div class="actions">
      <a [routerLink]="['/', a.slug]">Обзор</a>
      @if (a.visualization) { <a class="primary" [routerLink]="['/', a.slug, 'play']">▶ Играть</a> }
      @if (a.code.length) { <a [routerLink]="['/', a.slug, 'code']">Код</a> }
    </div>
  `,
  styleUrl: './card.css',
})
export class AlgorithmCard {
  protected readonly catalog = inject(Catalog);
  readonly algorithm = input.required<Algorithm>();
}
