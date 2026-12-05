import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {Title} from '@angular/platform-browser';
import {RouterLink} from '@angular/router';
import {Avatar} from '../ui/avatar';

@Component({
  selector: 'onyx-not-found',
  imports: [Avatar, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="wrap">
      <onyx-avatar [size]="96" color="#4a5463" [mystery]="true" />
      <h1>404</h1>
      <p>Даже A* не нашёл эту страницу. А он находит всё.</p>
      <a class="btn btn-primary" routerLink="/">На главную</a>
    </section>
  `,
  styles: `
    section { text-align: center; padding: 100px 0; }
    h1 { font-size: 64px; margin: 12px 0 0; }
    p { color: var(--muted); margin-bottom: 24px; }
  `,
})
export class NotFound {
  constructor() {
    inject(Title).setTitle('404 · Алгоритмы-персонажи');
  }
}
