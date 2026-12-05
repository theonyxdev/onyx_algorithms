import {ChangeDetectionStrategy, Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {REPO_URL} from '../core/catalog';

@Component({
  selector: 'onyx-top-bar',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap bar">
      <a class="brand" routerLink="/">
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M16 2 30 16 16 30 2 16Z" fill="none" stroke="currentColor" stroke-width="2.5" />
          <path d="M16 9 23 16 16 23 9 16Z" fill="#ff5c5c" />
        </svg>
        <span>onyx<span class="dim">/</span>algorithms</span>
      </a>
      <nav>
        <a class="hide-sm" routerLink="/" fragment="series">Персонажи</a>
        <a [href]="repo" target="_blank" rel="noopener" data-umami-event="github_open" data-umami-event-from="top-bar">GitHub <span class="dim">↗</span></a>
      </nav>
    </div>
  `,
  styles: `
    :host {
      position: sticky; top: 0; z-index: 10; display: block;
      background: rgb(12 16 22 / .78); backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--line);
    }
    .bar { display: flex; align-items: center; justify-content: space-between; height: 60px; }
    .brand { display: flex; align-items: center; gap: 10px; color: var(--text); font-weight: 800; }
    .brand:hover { text-decoration: none; }
    nav { display: flex; gap: 22px; }
    nav a { color: var(--muted); font-weight: 600; font-size: 15px; }
    nav a:hover { color: var(--text); text-decoration: none; }
    .dim { color: var(--dim); }
    @media (max-width: 560px) { .hide-sm { display: none; } }
  `,
})
export class TopBar {
  protected readonly repo = REPO_URL;
}
