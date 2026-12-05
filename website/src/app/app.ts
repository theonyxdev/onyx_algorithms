import {Component} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {SiteFooter} from './ui/site-footer';
import {TopBar} from './ui/top-bar';

@Component({
  selector: 'onyx-root',
  imports: [RouterOutlet, TopBar, SiteFooter],
  template: `
    <onyx-top-bar />
    <main><router-outlet /></main>
    <onyx-site-footer />
  `,
  styles: `
    :host { display: flex; flex-direction: column; min-height: 100vh; }
    main { flex: 1; }
  `,
})
export class App {}
