// Build-time checks for algorithms/<slug>/meta.json. Every problem is collected, so one run lists them all.
// Used by build-content.mjs and by tests/catalog/catalog-schema.test.ts.

export const REQUIRED = ['slug', 'number', 'title', 'character', 'tagline', 'color', 'categories', 'paradigms', 'difficulty'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const COLOR = /^#[0-9a-f]{6}$/i;

/**
 * @param {Array<{folder: string, meta: any}>} entries one per algorithms/<folder>/meta.json
 * @param {{categories: object, paradigms: object, difficulty: object}} taxonomies the id → title maps
 * @param {(name: string) => boolean} hasVisualization whether visualizations/<name> exists
 * @param {(folder: string, file: string) => boolean} hasFile whether algorithms/<folder>/<file> exists
 * @returns {string[]} problems, "<folder>: message"; empty when the catalog is valid
 */
export function validateCatalog(entries, taxonomies, hasVisualization, hasFile) {
  const errors = [];
  const bySlug = new Map();
  const byNumber = new Map();
  let featured = 0;

  for (const {folder, meta} of entries) {
    const err = message => errors.push(`${folder}: ${message}`);
    for (const field of REQUIRED) if (meta[field] == null) err(`missing "${field}"`);

    if (meta.slug != null) {
      if (meta.slug !== folder) err(`slug "${meta.slug}" must match the folder name`);
      if (!SLUG.test(meta.slug)) err(`slug "${meta.slug}" must be lowercase words joined by "-"`);
      if (bySlug.has(meta.slug)) err(`slug "${meta.slug}" is also used by ${bySlug.get(meta.slug)}`);
      bySlug.set(meta.slug, folder);
    }
    if (meta.number != null) {
      if (!Number.isInteger(meta.number) || meta.number < 1) err(`"number" must be a positive integer`);
      if (byNumber.has(meta.number)) err(`number ${meta.number} is also used by ${byNumber.get(meta.number)}`);
      byNumber.set(meta.number, folder);
    }
    if (meta.color != null && !COLOR.test(meta.color)) err(`"color" must look like #rrggbb`);

    checkIds(err, meta.categories, 'categories', taxonomies.categories, 'algorithms/categories.json');
    checkIds(err, meta.paradigms, 'paradigms', taxonomies.paradigms, 'algorithms/paradigms.json', true);
    if (meta.difficulty != null && !Object.hasOwn(taxonomies.difficulty, meta.difficulty)) {
      err(`unknown difficulty "${meta.difficulty}", use one of ${Object.keys(taxonomies.difficulty).join(', ')}`);
    }

    if (meta.tags != null && !(Array.isArray(meta.tags) && meta.tags.every(t => typeof t === 'string'))) err(`"tags" must be a list of strings`);
    if (meta.facts != null && !(Array.isArray(meta.facts) && meta.facts.every(f => Array.isArray(f) && f.length === 2))) {
      err(`"facts" must be a list of [label, value] pairs`);
    }
    for (const code of meta.code ?? []) {
      if (!code.lang || !code.label || !code.file) err(`every "code" entry needs lang, label and file`);
      else if (!hasFile(folder, code.file)) err(`code file ${code.file} does not exist`);
    }
    if (!hasFile(folder, 'README.md')) err(`README.md (the overview tab) is missing`);
    if (meta.visualization != null && !hasVisualization(meta.visualization)) err(`visualizations/${meta.visualization} does not exist`);
    if (meta.featured != null && typeof meta.featured !== 'boolean') err(`"featured" must be true or false`);
    if (meta.featured === true) featured++;
  }
  if (featured > 1) errors.push(`catalog: ${featured} algorithms have "featured": true, only the latest video's character may`);
  return errors;
}

function checkIds(err, ids, field, known, file, allowEmpty = false) {
  if (ids == null) return;
  if (!Array.isArray(ids) || !ids.every(id => typeof id === 'string')) return err(`"${field}" must be a list of ids`);
  if (!allowEmpty && ids.length === 0) return err(`"${field}" needs at least one id`);
  if (new Set(ids).size !== ids.length) err(`"${field}" lists an id twice`);
  for (const id of ids) if (!Object.hasOwn(known, id)) err(`unknown ${field} id "${id}", add it to ${file}`);
}
