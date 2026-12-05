import {ChangeDetectionStrategy, Component, computed, inject, input} from '@angular/core';
import {Catalog} from '../../core/catalog';
import {TrustedHtmlPipe} from '../../core/trusted-html.pipe';
import {CodeViewer} from '../../ui/code-viewer';

/** implementation.md with the code viewer dropped into its <!-- code --> slot. */
@Component({
  selector: 'onyx-code-tab',
  imports: [CodeViewer, TrustedHtmlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (algorithm(); as a) {
      <article class="prose">
        <div [innerHTML]="a.implementation.beforeHtml | trustedHtml"></div>
        @if (a.code.length) {
          <onyx-code-viewer [files]="a.code" />
        }
        <div [innerHTML]="a.implementation.afterHtml | trustedHtml"></div>
      </article>
    }
  `,
  styles: `
    .prose { max-width: 860px; padding: 36px 0 60px; }
  `,
})
export class CodeTab {
  readonly slug = input.required<string>();
  private readonly catalog = inject(Catalog);
  protected readonly algorithm = computed(() => this.catalog.bySlug(this.slug()));
}
