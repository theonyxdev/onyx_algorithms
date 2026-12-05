import {ChangeDetectionStrategy, Component, computed, inject, input, signal} from '@angular/core';
import {Analytics} from '../core/analytics';
import {REPO_URL} from '../core/catalog';
import type {CodeFile} from '../core/catalog.model';
import {TrustedHtmlPipe} from '../core/trusted-html.pipe';

/** Language tabs over the highlighted files of one algorithm, with copy, download and GitHub links. */
@Component({
  selector: 'onyx-code-viewer',
  imports: [TrustedHtmlPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bar">
      <div class="tabs" role="tablist">
        @for (file of files(); track file.path; let i = $index) {
          <button type="button" role="tab" [class.on]="i === active()" [attr.aria-selected]="i === active()"
                  (click)="select(i)">{{ file.label }}</button>
        }
      </div>
      <div class="tools">
        <button type="button" (click)="copy()">{{ copied() ? 'Скопировано ✓' : 'Копировать' }}</button>
        <button type="button" (click)="download()">Скачать</button>
        <a class="hide-sm" [href]="githubUrl()" target="_blank" rel="noopener"
           data-umami-event="github_open" data-umami-event-from="code" [attr.data-umami-event-lang]="current().lang">GitHub ↗</a>
      </div>
    </div>
    <div class="file">{{ current().path }}</div>
    <div class="body" [innerHTML]="current().html | trustedHtml"></div>
  `,
  styles: `
    :host { display: block; margin: 26px 0 8px; border-radius: var(--radius); border: 1px solid var(--line); background: var(--card); overflow: hidden; }
    .bar { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 10px 12px; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
    .tabs, .tools { display: flex; gap: 6px; }
    button, a {
      font: 700 14px var(--sans); color: var(--muted); background: transparent; border: 1px solid transparent;
      padding: 8px 14px; border-radius: 10px; cursor: pointer;
    }
    button:hover, a:hover { color: var(--text); text-decoration: none; }
    .tabs button.on { color: var(--text); background: rgb(255 255 255 / .05); border-color: var(--line-2); }
    .tools button, .tools a { border-color: var(--line-2); }
    .file { font: 600 12px var(--mono); color: var(--dim); padding: 12px 20px 0; }
    .body ::ng-deep pre.code { margin: 8px 0 0; border: 0; border-radius: 0; }
    @media (max-width: 560px) { .hide-sm { display: none; } }
  `,
})
export class CodeViewer {
  readonly files = input.required<readonly CodeFile[]>();

  private readonly analytics = inject(Analytics);
  protected readonly active = signal(0);
  protected readonly copied = signal(false);
  protected readonly current = computed(() => this.files()[this.active()]);
  protected readonly githubUrl = computed(() => `${REPO_URL}/blob/main/${this.current().path}`);

  protected select(i: number): void {
    this.active.set(i);
    this.analytics.track('code_tab', {lang: this.current().lang});
  }

  protected async copy(): Promise<void> {
    await navigator.clipboard.writeText(this.current().source);
    this.analytics.track('code_copy', {lang: this.current().lang});
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600);
  }

  protected download(): void {
    const {source, file, lang} = this.current();
    this.analytics.track('code_download', {lang});
    const url = URL.createObjectURL(new Blob([source], {type: 'text/plain;charset=utf-8'}));
    const link = Object.assign(document.createElement('a'), {href: url, download: file});
    link.click();
    URL.revokeObjectURL(url);
  }
}
