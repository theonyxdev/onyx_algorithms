/**
 * Levenshtein distance — he knows what you meant to type.
 *
 * How many single-letter edits (replace, insert, delete; each costs 1) turn one word into another.
 * He fills a table: cell [i][j] is the distance between the first i letters of `typed`
 * and the first j letters of `word`. Every cell takes the cheapest of its three neighbours,
 * so the bottom-right corner is the answer.
 *
 * The visualization in visualizations/levenshtein imports this file.
 */

/** The whole table, (typed.length + 1) × (word.length + 1). Handy for drawing it. */
export function editTable(typed: string, word: string): number[][] {
  const a = [...typed], b = [...word];
  const table = Array.from({length: a.length + 1}, (_, i) => Array.from({length: b.length + 1}, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      table[i][j] = Math.min(
        table[i - 1][j] + 1,                                  // delete a letter you typed
        table[i][j - 1] + 1,                                  // insert a missing letter
        table[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), // keep it, or replace it
      );
    }
  }
  return table;
}

export function distance(typed: string, word: string): number {
  return editTable(typed, word).at(-1)!.at(-1)!;
}

export interface Guess {
  readonly word: string;
  readonly distance: number;
}

/**
 * Dictionary words sorted by distance, closest first. Equal distances keep dictionary order,
 * so put more common words first, like a real spell checker ranks by frequency.
 */
export function rank(typed: string, dictionary: readonly string[]): Guess[] {
  return dictionary
    .map((word, order) => ({word, distance: distance(typed.toLowerCase(), word), order}))
    .sort((x, y) => x.distance - y.distance || x.order - y.order)
    .map(({word, distance}) => ({word, distance}));
}
