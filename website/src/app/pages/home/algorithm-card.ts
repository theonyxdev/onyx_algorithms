import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import type {Algorithm} from '../../core/catalog.model';
import {Avatar} from '../../ui/avatar';

@Component({
  selector: 'onyx-algorithm-card',
  imports: [Avatar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {'[style.--c]': 'algorithm().color'},
  template: `
    @let a = algorithm();
    <a class="cover" [routerLink]="['/', a.slug]" [attr.aria-label]="a.title + ': обзор'"></a>
    <div class="top">
      <onyx-avatar [color]="a.color" [size]="58" />
      <span class="num">#{{ a.number }}</span>
    </div>
    <h3>{{ a.title }}</h3>
    <p class="character">{{ a.character }}</p>
    <p class="tagline">{{ a.tagline }}</p>
    <div class="chips">
      @for (tag of a.tags; track tag) { <span class="chip">{{ tag }}</span> }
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
  readonly algorithm = input.required<Algorithm>();
}
