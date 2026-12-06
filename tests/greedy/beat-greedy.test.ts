import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {COIN_SETS, judge, makeRound, mistakesOf, pickRound} from '../../visualizations/greedy/beat-greedy.ts';

const pence = COIN_SETS[0];

describe('Beat Greedy game', () => {
  it('only offers coin sets where he can be beaten', () => {
    for (const set of COIN_SETS) assert.ok(mistakesOf(set.coins).length > 0, set.name);
  });

  it('lets you win with 24 + 24 against his 30 + 12 + 6', () => {
    const round = makeRound(pence, 48);
    assert.deepEqual(judge(round, [24, 24]), {kind: 'you-win', yours: 2, his: 3});
  });

  it('calls it a draw when you count like him, and a loss with more coins', () => {
    const round = makeRound(pence, 48);
    assert.deepEqual(judge(round, [30, 12, 6]), {kind: 'draw', yours: 3, greedyWasRight: false});
    assert.equal(judge(round, [24, 12, 12]).kind, 'draw');
    assert.equal(judge(round, [24, 12, 6, 6]).kind, 'he-wins');
  });

  it('says when he was right and a draw is the best you can do', () => {
    const round = makeRound(pence, 36);   // 30 + 6, nothing beats two coins
    assert.deepEqual(judge(round, [24, 12]), {kind: 'draw', yours: 2, greedyWasRight: true});
  });

  it('tells how much is missing or too much', () => {
    const round = makeRound(pence, 48);
    assert.deepEqual(judge(round, [30]), {kind: 'short', missing: 18});
    assert.deepEqual(judge(round, [30, 24]), {kind: 'over', extra: 6});
  });

  it('never repeats the previous round', () => {
    let round = pickRound();
    for (let i = 0; i < 100; i++) {
      const next = pickRound(round);
      assert.ok(next.set !== round.set || next.amount !== round.amount);
      round = next;
    }
  });
});
