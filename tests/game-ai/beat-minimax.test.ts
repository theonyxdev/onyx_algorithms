import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {newGame, outcome, play} from '../../visualizations/minimax/beat-minimax.ts';

describe('Beat Minimax game', () => {
  it('lets you start as X, or makes his first move as X', () => {
    assert.equal(newGame(true).board.filter(Boolean).length, 0);
    const his = newGame(false);
    assert.equal(his.board.filter(c => c === 'X').length, 1);
    assert.equal(his.games, 255168);
  });

  it('answers every move of yours at once and shows what he saw', () => {
    const g = play(newGame(true), 0);
    assert.equal(g.board[0], 'X');
    assert.equal(g.board[4], 'O');
    assert.equal(g.lastMove, 4);
    assert.equal(g.thoughts.length, 8);
    assert.equal(g.thoughts.find(t => t.cell === 4)!.score, 0);
  });

  it('ignores taken cells and moves after the end', () => {
    const g = play(newGame(true), 0);
    assert.equal(play(g, 0), g);
    assert.equal(play(g, 4), g);
  });

  it('never lets you win, whether you play carefully or carelessly', () => {
    let g = newGame(true, () => 0);
    for (const cell of [4, 2, 3, 7, 8, 0, 6, 1, 5]) g = play(g, cell, () => 0);
    assert.ok(['draw', 'he-wins'].includes(outcome(g)));
    assert.notEqual(outcome(g), 'you-win');

    let bad = newGame(true, () => 0);
    bad = play(bad, 1, () => 0);   // edge: not losing yet
    bad = play(bad, 7, () => 0);
    bad = play(bad, 6, () => 0);
    while (outcome(bad) === 'playing') bad = play(bad, bad.board.indexOf(null), () => 0);
    assert.notEqual(outcome(bad), 'you-win');
  });
});
