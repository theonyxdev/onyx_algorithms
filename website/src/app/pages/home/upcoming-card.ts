import {ChangeDetectionStrategy, Component, input} from '@angular/core';
import type {Upcoming} from '../../core/catalog.model';
import {Avatar} from '../../ui/avatar';

@Component({
  selector: 'onyx-upcoming-card',
  imports: [Avatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {class: 'soon'},
  template: `
    @let u = upcoming();
    <div class="top">
      <onyx-avatar color="#2a3240" [size]="58" [mystery]="true" />
      <span class="num">#{{ u.number }}</span>
    </div>
    <h3>{{ u.title }}</h3>
    <p class="character">{{ u.character }}</p>
    <p class="tagline">Скоро: появится вместе с роликом.</p>
  `,
  styleUrl: './card.css',
})
export class UpcomingCard {
  readonly upcoming = input.required<Upcoming>();
}
