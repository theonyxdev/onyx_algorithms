import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {RouterLink} from '@angular/router';
import {Catalog} from '../../core/catalog';
import {TrustedHtmlPipe} from '../../core/trusted-html.pipe';

@Component({
  selector: 'onyx-overview-tab',
  imports: [RouterLink, TrustedHtmlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (algorithm(); as a) {
      <div class="layout">
        <article class="prose">
          <p class="lede">{{ a.tagline }}</p>
          <div [innerHTML]="a.overviewHtml | trustedHtml"></div>
        </article>
        <aside>
          @if (a.facts.length) {
            <dl>
              @for (fact of a.facts; track fact.label) {
                <div><dt>{{ fact.label }}</dt><dd>{{ fact.value }}</dd></div>
              }
            </dl>
          }
          @if (a.visualization) {
            <a class="btn btn-primary btn-block" routerLink="../play">▶ Сыграть против {{ a.opponent }}</a>
          }
          @if (a.code.length) {
            <a class="btn btn-block" routerLink="../code">Смотреть код</a>
          }
        </aside>
      </div>
    }
  `,
  styles: `
    .layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 48px; padding: 36px 0 60px; align-items: start; }
    .prose { max-width: 720px; }
    .lede { font-size: 20px; color: var(--text); margin-top: 0; padding-left: 16px; border-left: 3px solid var(--accent); }
    aside { position: sticky; top: 84px; display: flex; flex-direction: column; gap: 10px; }
    dl { margin: 0 0 6px; padding: 6px 18px; border-radius: var(--radius); background: var(--card); border: 1px solid var(--line); }
    dl div { padding: 12px 0; border-bottom: 1px solid var(--line); }
    dl div:last-child { border-bottom: 0; }
    dt { font: 700 11px var(--mono); letter-spacing: .14em; text-transform: uppercase; color: var(--dim); }
    dd { margin: 3px 0 0; font-weight: 700; }
    @media (max-width: 900px) {
      .layout { grid-template-columns: minmax(0, 1fr); gap: 28px; }
      aside { position: static; }
    }
    @media (max-width: 560px) {
      /* The game is why most people come from a phone: the button goes above the text. */
      .layout { padding-top: 20px; gap: 20px; }
      aside { order: -1; }
      dl { padding: 2px 14px; }
      dl div { padding: 8px 0; display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
      dd { margin: 0; text-align: right; font-size: 14px; }
      .lede { font-size: 17px; }
    }
  `,
})
export class OverviewTab {
  readonly slug = input.required<string>();
  private readonly catalog = inject(Catalog);
  protected readonly algorithm = computed(() => this.catalog.bySlug(this.slug()));
}
