import {Injectable} from '@angular/core';
import {ALGORITHMS, CATEGORY_TITLES, UPCOMING} from '../../generated/catalog';
import type {Algorithm, Upcoming} from './catalog.model';

export const REPO_URL = 'https://github.com/theonyxdev/onyx_algorithms';

export interface CategoryGroup {
  readonly id: string;
  readonly title: string;
  readonly algorithms: readonly Algorithm[];
  readonly upcoming: readonly Upcoming[];
}

@Injectable({providedIn: 'root'})
export class Catalog {
  readonly algorithms = ALGORITHMS;
  readonly upcoming = UPCOMING;

  /** Categories that have something to show, in the order of categories.json. */
  readonly groups: readonly CategoryGroup[] = Object.entries(CATEGORY_TITLES)
    .map(([id, title]) => ({
      id,
      title,
      algorithms: ALGORITHMS.filter(a => a.category === id),
      upcoming: UPCOMING.filter(u => u.category === id),
    }))
    .filter(g => g.algorithms.length + g.upcoming.length > 0);

  /** The character of the latest video ("featured": true in meta.json), else the highest number. */
  readonly latest: Algorithm | undefined = ALGORITHMS.find(a => a.featured) ?? ALGORITHMS.at(-1);

  bySlug(slug: string): Algorithm | undefined {
    return ALGORITHMS.find(a => a.slug === slug);
  }

  categoryTitle(id: string): string {
    return CATEGORY_TITLES[id] ?? id;
  }
}
