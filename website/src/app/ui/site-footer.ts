import {ChangeDetectionStrategy, Component} from '@angular/core';
import {REPO_URL} from '../core/catalog';

@Component({
  selector: 'onyx-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap row">
      <span><b>Алгоритмы-персонажи</b> · серия канала The Onyx Dev</span>
      <span>Код под лицензией MIT · <a [href]="repo" target="_blank" rel="noopener" data-umami-event="github_open" data-umami-event-from="footer">исходники на GitHub</a></span>
    </div>
  `,
  styles: `
    :host { display: block; border-top: 1px solid var(--line); margin-top: 40px; }
    .row { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 26px 0; color: var(--dim); font-size: 14px; }
    b { color: var(--muted); }
  `,
})
export class SiteFooter {
  protected readonly repo = REPO_URL;
}
