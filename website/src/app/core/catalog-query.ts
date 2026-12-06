/**
 * The catalog's search, filters, sorting and "related characters", as plain functions.
 * No Angular here, so tests/catalog runs it on plain Node against the real meta.json files.
 */

/** The part of an algorithm the catalog needs. */
export interface Classified {
  readonly slug: string;
  readonly number: number;
  readonly title: string;
  readonly character: string;
  readonly tagline: string;
  readonly tags: readonly string[];
  readonly categories: readonly string[];
  readonly paradigms: readonly string[];
  readonly difficulty: string;
}

export type SortKey = 'number' | 'title' | 'difficulty';
export const SORT_KEYS: readonly SortKey[] = ['number', 'title', 'difficulty'];

export interface CatalogQuery {
  readonly q: string;
  readonly category: string | null;
  readonly paradigm: string | null;
  readonly difficulty: string | null;
  readonly sort: SortKey;
}

export const DEFAULT_QUERY: CatalogQuery = {q: '', category: null, paradigm: null, difficulty: null, sort: 'number'};

/** Id → title for every taxonomy, in display order (the order of the JSON files). */
export interface Taxonomy {
  readonly categories: ReadonlyMap<string, string>;
  readonly paradigms: ReadonlyMap<string, string>;
  readonly difficulties: ReadonlyMap<string, string>;
}

/** Lower case, ё as е, single spaces: «Ёж  Дейкстры» and «еж дейкстры» are the same search. */
export function normalize(text: string): string {
  return text.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g, ' ').trim();
}

/** Everything a search may hit: name, ability, description, tags, category and paradigm titles. */
export function searchText(a: Classified, taxonomy: Taxonomy): string {
  return normalize([
    a.title, a.slug, `#${a.number}`, a.character, a.tagline, ...a.tags,
    ...a.categories.map(id => taxonomy.categories.get(id) ?? id),
    ...a.paradigms.map(id => taxonomy.paradigms.get(id) ?? id),
  ].join(' '));
}

/** Every word of the search must be found somewhere; the filters must all hold. */
export function filterAlgorithms<T extends Classified>(list: readonly T[], query: CatalogQuery, taxonomy: Taxonomy): T[] {
  const words = normalize(query.q).split(' ').filter(Boolean);
  return list.filter(a =>
    (!query.category || a.categories.includes(query.category)) &&
    (!query.paradigm || a.paradigms.includes(query.paradigm)) &&
    (!query.difficulty || a.difficulty === query.difficulty) &&
    (words.length === 0 || ((text: string) => words.every(w => text.includes(w)))(searchText(a, taxonomy))));
}

/** A copy sorted by the key; the character number breaks ties, so the order is always the same. */
export function sortAlgorithms<T extends Classified>(list: readonly T[], sort: SortKey, taxonomy: Taxonomy): T[] {
  const level = [...taxonomy.difficulties.keys()];
  const by: Record<SortKey, (a: T, b: T) => number> = {
    number: () => 0,
    title: (a, b) => a.title.localeCompare(b.title, 'ru'),
    difficulty: (a, b) => level.indexOf(a.difficulty) - level.indexOf(b.difficulty),
  };
  return [...list].sort((a, b) => by[sort](a, b) || a.number - b.number);
}

export function runQuery<T extends Classified>(list: readonly T[], query: CatalogQuery, taxonomy: Taxonomy): T[] {
  return sortAlgorithms(filterAlgorithms(list, query, taxonomy), query.sort, taxonomy);
}

export function isFiltered(query: CatalogQuery): boolean {
  return normalize(query.q) !== '' || query.category !== null || query.paradigm !== null || query.difficulty !== null;
}

/**
 * How close two characters are: a shared category counts 2 (same kind of problem), a shared paradigm 1
 * (same way of thinking). Nothing is hard-coded: a new character finds its relatives by its meta.json.
 */
export function relatedness(a: Classified, b: Classified): number {
  const shared = (x: readonly string[], y: readonly string[]) => x.filter(id => y.includes(id)).length;
  return 2 * shared(a.categories, b.categories) + shared(a.paradigms, b.paradigms);
}

/** The closest characters first, then the nearest by number to fill up; `related` says how many really are. */
export function relatedTo<T extends Classified>(a: T, list: readonly T[], limit = 3): {readonly items: T[]; readonly related: number} {
  const others = list.filter(b => b.slug !== a.slug);
  const close = others
    .map(b => ({b, score: relatedness(a, b)}))
    .filter(x => x.score > 0)
    .sort((x, y) => y.score - x.score || Math.abs(x.b.number - a.number) - Math.abs(y.b.number - a.number))
    .slice(0, limit)
    .map(x => x.b);
  const fill = others
    .filter(b => !close.includes(b))
    .sort((x, y) => Math.abs(x.number - a.number) - Math.abs(y.number - a.number) || x.number - y.number)
    .slice(0, limit - close.length);
  return {items: [...close, ...fill], related: close.length};
}

/** URL query parameters → query. Unknown ids and sort keys are dropped, so an old link never shows an empty page by mistake. */
export function queryFromParams(params: (name: string) => string | null, taxonomy: Taxonomy): CatalogQuery {
  const known = (value: string | null, ids: ReadonlyMap<string, string>) => (value && ids.has(value) ? value : null);
  const sort = params('sort');
  return {
    q: params('q') ?? '',
    category: known(params('cat'), taxonomy.categories),
    paradigm: known(params('p'), taxonomy.paradigms),
    difficulty: known(params('d'), taxonomy.difficulties),
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : 'number',
  };
}

/** Query → URL query parameters; defaults are left out (null), so the plain catalog has a plain URL. */
export function queryToParams(query: CatalogQuery): Record<string, string | null> {
  return {
    q: query.q.trim() || null,
    cat: query.category,
    p: query.paradigm,
    d: query.difficulty,
    sort: query.sort === 'number' ? null : query.sort,
  };
}
