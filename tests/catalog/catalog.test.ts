import assert from 'node:assert/strict';
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {validateCatalog} from '../../website/scripts/content/catalog-schema.mjs';
import {
  type Classified, DEFAULT_QUERY, isFiltered, queryFromParams, queryToParams, relatedTo, runQuery, type Taxonomy,
} from '../../website/src/app/core/catalog-query.ts';

const ROOT = new URL('../../algorithms/', import.meta.url);
const json = (file: string) => JSON.parse(readFileSync(new URL(file, ROOT), 'utf8'));
const taxonomies = {categories: json('categories.json'), paradigms: json('paradigms.json'), difficulty: json('difficulty.json')};
const taxonomy: Taxonomy = {
  categories: new Map(Object.entries(taxonomies.categories)),
  paradigms: new Map(Object.entries(taxonomies.paradigms)),
  difficulties: new Map(Object.entries(taxonomies.difficulty)),
};

const folders = readdirSync(ROOT, {withFileTypes: true})
  .filter(d => d.isDirectory() && existsSync(new URL(`${d.name}/meta.json`, ROOT)))
  .map(d => d.name);
const entries = folders.map(folder => ({folder, meta: json(`${folder}/meta.json`)}));
const algorithms: Classified[] = entries.map(e => ({tags: [], ...e.meta})).sort((a, b) => a.number - b.number);

const hasFile = (folder: string, file: string) => existsSync(new URL(`${folder}/${file}`, ROOT));
const hasVisualization = (name: string) => existsSync(new URL(`../visualizations/${name}`, ROOT));
const validate = (list: {folder: string; meta: unknown}[]) => validateCatalog(list, taxonomies, hasVisualization, hasFile);
const slugs = (list: readonly Classified[]) => list.map(a => a.slug);

describe('catalog metadata', () => {
  it('every algorithms/<slug>/meta.json is valid', () => {
    assert.deepEqual(validate(entries), []);
  });

  it('every algorithm folder sits directly in algorithms/, one per slug', () => {
    assert.deepEqual([...folders].sort(), ['astar', 'dijkstra', 'levenshtein', 'minimax', 'perlin']);
  });

  it('keeps the character numbers from the videos', () => {
    assert.deepEqual(algorithms.map(a => `${a.number} ${a.slug}`), ['1 astar', '2 dijkstra', '3 minimax', '4 perlin', '5 levenshtein']);
  });

  it('rejects duplicate slugs and numbers, unknown ids and a folder mismatch', () => {
    const real = entries.find(e => e.folder === 'dijkstra')!;
    // Featured on purpose, whoever carries the flag today: three of them must be refused.
    const dijkstra = {...real, meta: {...real.meta, featured: true}};
    const errors = validate([
      dijkstra,
      {folder: 'dijkstra', meta: {...dijkstra.meta}},
      {folder: 'copy', meta: {...dijkstra.meta, categories: ['graphs', 'magic'], paradigms: ['guessing'], difficulty: 'easy'}},
    ]);
    const has = (text: string) => assert.ok(errors.some(e => e.includes(text)), `expected "${text}" in\n${errors.join('\n')}`);
    has('slug "dijkstra" is also used by dijkstra');
    has('number 2 is also used by dijkstra');
    has('slug "dijkstra" must match the folder name');
    has('unknown categories id "magic"');
    has('unknown paradigms id "guessing"');
    has('unknown difficulty "easy"');
    has('3 algorithms have "featured": true');
  });

  it('rejects a meta.json with missing fields', () => {
    const errors = validate([{folder: 'astar', meta: {slug: 'astar', number: 1}}]);
    for (const field of ['title', 'categories', 'paradigms', 'difficulty']) {
      assert.ok(errors.includes(`astar: missing "${field}"`), field);
    }
  });
});

describe('catalog query', () => {
  const query = (patch: Partial<typeof DEFAULT_QUERY>) => runQuery(algorithms, {...DEFAULT_QUERY, ...patch}, taxonomy);

  it('shows everyone in series order by default', () => {
    assert.deepEqual(slugs(query({})), ['astar', 'dijkstra', 'minimax', 'perlin', 'levenshtein']);
    assert.equal(isFiltered(DEFAULT_QUERY), false);
  });

  it('one character can be in several categories', () => {
    assert.deepEqual(slugs(query({category: 'pathfinding'})), ['astar', 'dijkstra']);
    assert.deepEqual(slugs(query({category: 'graphs'})), ['astar', 'dijkstra']);
    assert.deepEqual(slugs(query({category: 'math'})), ['perlin']);
  });

  it('filters by paradigm and difficulty', () => {
    assert.deepEqual(slugs(query({paradigm: 'greedy'})), ['dijkstra']);
    assert.deepEqual(slugs(query({paradigm: 'dynamic-programming'})), ['levenshtein']);
    assert.equal(query({difficulty: 'advanced'}).length, 0);
  });

  it('searches the name, the ability, tags and category titles, ignoring case and ё', () => {
    assert.deepEqual(slugs(query({q: 'ДЕЙКСТРА'})), ['dijkstra']);
    assert.deepEqual(slugs(query({q: 'крестики'})), ['minimax']);
    assert.deepEqual(slugs(query({q: 'поиск пути'})), ['astar', 'dijkstra']);
    assert.deepEqual(slugs(query({q: 'динамическое'})), ['levenshtein']);
    assert.deepEqual(slugs(query({q: 'граф навигация'})), ['dijkstra']);
    assert.deepEqual(query({q: 'квантовый'}), []);
  });

  it('sorts by title in Russian order (Cyrillic before Latin), the series number breaking ties', () => {
    assert.deepEqual(query({sort: 'title'}).map(a => a.title), ['Дейкстра', 'Левенштейн', 'Минимакс', 'Шум Перлина', 'A*']);
    assert.deepEqual(slugs(query({sort: 'difficulty'})), ['astar', 'dijkstra', 'minimax', 'perlin', 'levenshtein']);
  });

  it('round-trips through the URL and drops what it does not know', () => {
    const q = {...DEFAULT_QUERY, q: 'путь', category: 'graphs', paradigm: 'greedy', sort: 'title' as const};
    const params = queryToParams(q);
    assert.deepEqual(queryFromParams(name => params[name] ?? null, taxonomy), q);
    assert.deepEqual(queryToParams(DEFAULT_QUERY), {q: null, cat: null, p: null, d: null, sort: null});
    const odd = queryFromParams(name => ({cat: 'magic', sort: 'random', d: 'intermediate'})[name] ?? null, taxonomy);
    assert.deepEqual(odd, {...DEFAULT_QUERY, difficulty: 'intermediate'});
  });
});

describe('related characters', () => {
  const by = (slug: string) => algorithms.find(a => a.slug === slug)!;

  it('come from shared categories and paradigms, not from a hard-coded list', () => {
    const astar = relatedTo(by('astar'), algorithms);
    assert.equal(astar.related, 1);
    assert.equal(astar.items[0].slug, 'dijkstra');
    assert.ok(!slugs(astar.items).includes('astar'));
  });

  it('fill up with the nearest characters of the series when nobody is related', () => {
    const minimax = relatedTo(by('minimax'), algorithms);
    assert.equal(minimax.related, 0);
    assert.deepEqual(slugs(minimax.items), ['dijkstra', 'perlin', 'astar']);
  });
});
