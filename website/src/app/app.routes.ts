import {inject} from '@angular/core';
import {type CanMatchFn, Routes} from '@angular/router';
import {Catalog} from './core/catalog';

/** Only slugs from the catalog open an algorithm page; anything else falls through to 404. */
const knownAlgorithm: CanMatchFn = (_route, segments) => inject(Catalog).bySlug(segments[0]?.path ?? '') !== undefined;

export const routes: Routes = [
  {
    path: '',
    title: 'Алгоритмы-персонажи · The Onyx Dev',
    loadComponent: () => import('./pages/home/home').then(m => m.Home),
  },
  {
    path: ':slug',
    canMatch: [knownAlgorithm],
    loadComponent: () => import('./pages/algorithm/algorithm-page').then(m => m.AlgorithmPage),
    children: [
      {path: '', loadComponent: () => import('./pages/algorithm/overview-tab').then(m => m.OverviewTab)},
      {path: 'play', loadComponent: () => import('./pages/algorithm/play-tab').then(m => m.PlayTab)},
      {path: 'code', loadComponent: () => import('./pages/algorithm/code-tab').then(m => m.CodeTab)},
    ],
  },
  {path: '**', loadComponent: () => import('./pages/not-found').then(m => m.NotFound)},
];
