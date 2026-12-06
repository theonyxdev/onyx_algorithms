import {Injectable} from '@angular/core';
import {ALGORITHMS, CATEGORIES, DIFFICULTIES, PARADIGMS, UPCOMING} from '../../generated/catalog';
import {type CatalogQuery, relatedTo, runQuery, type Taxonomy} from './catalog-query';
import type {Algorithm, Term} from './catalog.model';

export const REPO_URL = 'https://github.com/theonyxdev/onyx_algorithms';

/** A taxonomy entry that at least one character has, with how many do. */
export interface UsedTerm extends Term {
  readonly count: number;
}

const toMap = (terms: readonly Term[]) => new Map(terms.map(t => [t.id, t.title] as const));

/** Only what some character uses, in the order of the taxonomy file: empty categories never reach the screen. */
function used(terms: readonly Term[], idsOf: (a: Algorithm) => readonly string[]): UsedTerm[] {
  return terms
    .map(t => ({...t, count: ALGORITHMS.filter(a => idsOf(a).includes(t.id)).length}))
    .filter(t => t.count > 0);
}

@Injectable({providedIn: 'root'})
export class Catalog {
  readonly algorithms = ALGORITHMS;
  readonly upcoming = UPCOMING;

  readonly taxonomy: Taxonomy = {
    categories: toMap(CATEGORIES),
    paradigms: toMap(PARADIGMS),
    difficulties: toMap(DIFFICULTIES),
  };

  readonly categories = used(CATEGORIES, a => a.categories);
  readonly paradigms = used(PARADIGMS, a => a.paradigms);
  readonly difficulties = used(DIFFICULTIES, a => [a.difficulty]);

  /** The character of the latest video ("featured": true in meta.json), else the highest number. */
  readonly latest: Algorithm | undefined = ALGORITHMS.find(a => a.featured) ?? ALGORITHMS.at(-1);

  bySlug(slug: string): Algorithm | undefined {
    return ALGORITHMS.find(a => a.slug === slug);
  }

  query(query: CatalogQuery): Algorithm[] {
    return runQuery(ALGORITHMS, query, this.taxonomy);
  }

  related(algorithm: Algorithm, limit = 3) {
    return relatedTo(algorithm, ALGORITHMS, limit);
  }

  categoryTitle(id: string): string {
    return this.taxonomy.categories.get(id) ?? id;
  }

  paradigmTitle(id: string): string {
    return this.taxonomy.paradigms.get(id) ?? id;
  }

  difficultyTitle(id: string): string {
    return this.taxonomy.difficulties.get(id) ?? id;
  }
}
