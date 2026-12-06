import {ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners, provideZonelessChangeDetection} from '@angular/core';
import {provideRouter, withComponentInputBinding, withInMemoryScrolling, withRouterConfig} from '@angular/router';
import {ViewportScroller} from '@angular/common';
import {routes} from './app.routes';
import {Analytics} from './core/analytics';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideAppInitializer(() => inject(Analytics).load()),
    // Anchor links (/#series) land below the sticky top bar; the router ignores CSS scroll-margin.
    provideAppInitializer(() => inject(ViewportScroller).setOffset([0, 28])),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      // Child tabs (/astar/play) read the parent's :slug as an input too.
      withRouterConfig({paramsInheritanceStrategy: 'always'}),
      withInMemoryScrolling({scrollPositionRestoration: 'top', anchorScrolling: 'enabled'}),
    ),
  ],
};
