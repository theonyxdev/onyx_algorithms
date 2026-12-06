/**
 * "Beat Minimax": tic-tac-toe against algorithms/game-ai/minimax.
 * No DOM here: the website draws the board, this file runs the game.
 *
 * You tap a cell, he answers at once and shows what he saw: the score of every free cell
 * from his side (+1 he wins, 0 draw, -1 he loses). Spoiler: the best you can get is a draw.
 */
import {bestMove, type Cell, emptyBoard, isFull, type MoveScore, type Player, scoreMoves, winner, winningLine} from '#algorithms/game-ai/minimax/minimax';

export type Outcome = 'playing' | 'you-win' | 'he-wins' | 'draw';

export interface Game {
  readonly board: readonly Cell[];
  readonly you: Player;
  readonly him: Player;
  /** What he saw before his last move: the score of every cell that was free. */
  readonly thoughts: readonly MoveScore[];
  /** His last move, -1 if none yet. */
  readonly lastMove: number;
  /** Finished games he looked through for his last move. */
  readonly games: number;
}

/** A new game. X always moves first; if he is X, he has already made his first move. */
export function newGame(youStart: boolean, random = Math.random): Game {
  const you: Player = youStart ? 'X' : 'O';
  const game: Game = {board: emptyBoard(), you, him: youStart ? 'O' : 'X', thoughts: [], lastMove: -1, games: 0};
  return youStart ? game : reply(game, random);
}

export function outcome(game: Game): Outcome {
  const won = winner(game.board);
  if (won) return won === game.you ? 'you-win' : 'he-wins';
  return isFull(game.board) ? 'draw' : 'playing';
}

export const lineOf = (game: Game) => winningLine(game.board);

/** Your move in `cell`, then his answer. Returns the same game if the move is not allowed. */
export function play(game: Game, cell: number, random = Math.random): Game {
  if (outcome(game) !== 'playing' || game.board[cell] !== null) return game;
  const board = [...game.board];
  board[cell] = game.you;
  const next = {...game, board};
  return outcome(next) === 'playing' ? reply(next, random) : next;
}

function reply(game: Game, random: () => number): Game {
  const thoughts = scoreMoves(game.board, game.him);
  const cell = bestMove(game.board, game.him, random);
  const board = [...game.board];
  board[cell] = game.him;
  return {...game, board, thoughts, lastMove: cell, games: thoughts.reduce((s, m) => s + m.games, 0)};
}
