import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {bestMove, type Cell, emptyBoard, isOver, minimax, other, type Player, scoreMoves, winner} from '../../algorithms/game-ai/minimax/minimax.ts';

const parse = (s: string): Cell[] => [...s.replace(/\s/g, '')].map(c => (c === '.' ? null : (c as Player)));

/** Every game where he plays bestMove (with every tie-break) and you try every move. Calls back on each end. */
function everyGame(board: Cell[], turn: Player, him: Player, onEnd: (b: Cell[]) => void): void {
  if (isOver(board)) return onEnd(board);
  if (turn === him) {
    const top = scoreMoves(board, him);
    const best = Math.max(...top.map(m => m.score));
    for (const m of top.filter(x => x.score === best)) {
      board[m.cell] = him;
      everyGame(board, other(turn), him, onEnd);
      board[m.cell] = null;
    }
    return;
  }
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;
    board[i] = turn;
    everyGame(board, other(turn), him, onEnd);
    board[i] = null;
  }
}

describe('Minimax', () => {
  it('looks through 255 168 games from an empty board, and perfect play is a draw', () => {
    const s = minimax(emptyBoard(), 'X', 'X');
    assert.equal(s.games, 255168);
    assert.equal(s.score, 0);
  });

  it('never loses, whoever starts and whatever you play', () => {
    for (const him of ['X', 'O'] as const) {
      let games = 0;
      everyGame(emptyBoard(), 'X', him, board => {
        games++;
        assert.notEqual(winner(board), other(him));
      });
      assert.ok(games > 0);
    }
  });

  it('answers a corner with the centre, the only move that does not lose', () => {
    assert.equal(bestMove(parse('X.. ... ...'), 'O'), 4);
  });

  it('wins when he can and blocks when he must', () => {
    assert.equal(bestMove(parse('OO. XX. X..'), 'O'), 2);   // wins on the top row
    assert.equal(bestMove(parse('XX. .O. ...'), 'O'), 2);   // blocks your top row
  });

  it('scores each free cell from his side', () => {
    const scores = scoreMoves(parse('XX. .O. ...'), 'O');
    assert.equal(scores.find(m => m.cell === 2)!.score, 0);
    assert.ok(scores.filter(m => m.cell !== 2).every(m => m.score === -1));
  });
});
