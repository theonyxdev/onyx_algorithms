/**
 * Minimax — he never loses at tic-tac-toe.
 *
 * Before every move he plays every possible game to the end in his head.
 * A finished game scores +1 if he won, -1 if you won, 0 for a draw.
 * He assumes you play perfectly: on your turn he expects the move that is worst for him (min),
 * on his turn he takes the move that is best for him (max). The score of a move is the result
 * he is guaranteed whatever you do.
 *
 * The visualization in visualizations/minimax imports this file.
 */

export type Player = 'X' | 'O';
export type Cell = Player | null;
/** Nine cells, row by row: 0 1 2 / 3 4 5 / 6 7 8. */
export type Board = readonly Cell[];

export const LINES: readonly (readonly [number, number, number])[] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export const emptyBoard = (): Cell[] => Array<Cell>(9).fill(null);
export const other = (p: Player): Player => (p === 'X' ? 'O' : 'X');

/** The three cells of a finished line, or null. */
export function winningLine(board: Board): readonly [number, number, number] | null {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null;
}

export function winner(board: Board): Player | null {
  const line = winningLine(board);
  return line ? board[line[0]] : null;
}

export const isFull = (board: Board): boolean => board.every(c => c !== null);
export const isOver = (board: Board): boolean => winner(board) !== null || isFull(board);
export const freeCells = (board: Board): number[] => board.flatMap((c, i) => (c ? [] : [i]));

export interface Score {
  /** +1 he wins, 0 draw, -1 he loses — with both sides playing perfectly from here. */
  readonly score: number;
  /** How many moves until the game ends that way. He wins fast and loses slowly. */
  readonly depth: number;
  /** Finished games he looked through to get this score. */
  readonly games: number;
}

/** True if `a` is better than `b` for the player who is maximising. */
function better(a: Score, b: Score): boolean {
  if (a.score !== b.score) return a.score > b.score;
  return a.score > 0 ? a.depth < b.depth : a.depth > b.depth;
}

/**
 * The value of `board` for `me` when `turn` is to move. Plain minimax, no pruning:
 * every game is played to the end, so `games` counts all of them.
 */
export function minimax(board: Cell[], turn: Player, me: Player): Score {
  const won = winner(board);
  if (won) return {score: won === me ? 1 : -1, depth: 0, games: 1};
  if (isFull(board)) return {score: 0, depth: 0, games: 1};

  let best: Score | null = null;
  let games = 0;
  for (const i of freeCells(board)) {
    board[i] = turn;
    const child = minimax(board, other(turn), me);
    board[i] = null;
    games += child.games;
    const result = {score: child.score, depth: child.depth + 1, games: 0};
    // His turn: take the best result. Your turn: expect the worst result for him.
    if (!best || (turn === me ? better(result, best) : better(best, result))) best = result;
  }
  return {...best!, games};
}

export interface MoveScore extends Score {
  readonly cell: number;
}

/** Every free cell with the score he expects if `me` plays there now. */
export function scoreMoves(board: Board, me: Player): MoveScore[] {
  const work = [...board];
  return freeCells(board).map(cell => {
    work[cell] = me;
    const s = minimax(work, other(me), me);
    work[cell] = null;
    return {cell, score: s.score, depth: s.depth + 1, games: s.games};
  });
}

/**
 * His move: the best score; among equal ones a random one, so games do not all look the same.
 * Returns -1 when the game is over.
 */
export function bestMove(board: Board, me: Player, random = Math.random): number {
  const moves = scoreMoves(board, me);
  if (moves.length === 0 || isOver(board)) return -1;
  const top = moves.reduce((a, b) => (better(b, a) ? b : a));
  const equal = moves.filter(m => m.score === top.score && m.depth === top.depth);
  return equal[Math.floor(random() * equal.length)].cell;
}
