import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {fewestCoins, firstMistake, greedyChange} from '../../algorithms/greedy/greedy/greedy.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/change.json', import.meta.url), 'utf8'));

/** Brute force: try every amount, no theory involved. */
function bruteMistake(coins: number[], upTo: number): number | null {
  for (let amount = 1; amount <= upTo; amount++) {
    if (greedyChange(coins, amount)!.length > fewestCoins(coins, amount)!.length) return amount;
  }
  return null;
}

describe('Greedy change-making', () => {
  it('gives 30 + 12 + 6 for 48 old pence, while 24 + 24 is enough', () => {
    assert.deepEqual(greedyChange(fixture.oldBritishPence, fixture.amount)!.map(p => p.coin), fixture.expected.greedy);
    assert.deepEqual(fewestCoins(fixture.oldBritishPence, fixture.amount), fixture.expected.best);
  });

  it('records what is still owed after every coin', () => {
    assert.deepEqual(greedyChange(fixture.oldBritishPence, 48)!.map(p => p.left), [18, 6, 0]);
  });

  it('finds 48 as the first mistake, same as brute force', () => {
    assert.equal(firstMistake(fixture.oldBritishPence), fixture.expected.firstMistake);
    assert.equal(bruteMistake(fixture.oldBritishPence, 400), fixture.expected.firstMistake);
  });

  it('is never wrong with rubles, euro and dollar coins', () => {
    for (const coins of Object.values(fixture.canonical) as number[][]) {
      assert.equal(firstMistake(coins), null);
      assert.equal(bruteMistake(coins, 2000), null);
    }
  });

  it('gets stuck without a coin of 1 where the honest answer still exists', () => {
    assert.equal(greedyChange([3, 5], 4), null);
    assert.equal(greedyChange([4, 5], 8), null);         // takes 5, then 3 is left
    assert.deepEqual(fewestCoins([4, 5], 8), [4, 4]);
    assert.equal(fewestCoins([3, 5], 4), null);
  });

  it('rejects broken input', () => {
    assert.throws(() => greedyChange([1, 0], 5), RangeError);
    assert.throws(() => fewestCoins([1, 2], -1), RangeError);
  });
});
