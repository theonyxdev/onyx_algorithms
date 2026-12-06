import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {DICTIONARY, judge, pickTarget, TARGETS} from '../../visualizations/levenshtein/fool-levenshtein.ts';

describe('Fool Levenshtein game', () => {
  it('has a dictionary without duplicates and playable targets', () => {
    assert.equal(new Set(DICTIONARY).size, DICTIONARY.length);
    assert.ok(TARGETS.length >= 30);
  });

  it('lets him win on an honest typo', () => {
    assert.deepEqual(judge('привет', 'превет').verdict, {kind: 'he-wins', edits: 1});
  });

  it('lets you win when a typo lands closer to another word', () => {
    // "белка" with one replaced letter is "балка", which is in his dictionary
    const round = judge('белка', 'балка');
    assert.equal(round.verdict.kind, 'you-win');
  });

  it('does not count the word itself or something too far as a typo', () => {
    assert.equal(judge('кошка', 'кошка').verdict.kind, 'same');
    assert.equal(judge('кошка', 'собака').verdict.kind, 'too-far');
    assert.equal(judge('кошка', '  ').verdict.kind, 'empty');
  });

  it('never picks the same target twice in a row', () => {
    for (let i = 0; i < 50; i++) {
      const first = pickTarget();
      assert.notEqual(pickTarget(first), first);
    }
  });
});
