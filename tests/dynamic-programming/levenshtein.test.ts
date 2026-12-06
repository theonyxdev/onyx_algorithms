import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {distance, editTable, rank} from '../../algorithms/dynamic-programming/levenshtein/levenshtein.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/typo.json', import.meta.url), 'utf8'));

describe('Levenshtein', () => {
  it('guesses the word from the video', () => {
    assert.equal(rank(fixture.typed, fixture.dictionary)[0].word, fixture.expected.guess);
  });

  it('gives every dictionary word the distance shown in the video', () => {
    for (const [word, d] of Object.entries(fixture.expected.distances)) assert.equal(distance(fixture.typed, word), d);
  });

  it('counts each kind of edit as one', () => {
    assert.equal(distance('кот', 'кит'), 1);   // replace
    assert.equal(distance('кот', 'крот'), 1);  // insert
    assert.equal(distance('крот', 'кот'), 1);  // delete
    assert.equal(distance('', 'abc'), 3);
    assert.equal(distance('kitten', 'sitting'), 3);
  });

  it('is symmetric and zero only for the same word', () => {
    for (const [a, b] of [['привет', 'превед'], ['abc', 'cab'], ['', 'x']]) assert.equal(distance(a, b), distance(b, a));
    assert.equal(distance('слово', 'слово'), 0);
  });

  it('builds a table with the answer in the corner', () => {
    const table = editTable('превет', 'привет');
    assert.equal(table.length, 7);
    assert.equal(table[0].length, 7);
    assert.equal(table[6][6], 1);
  });
});
