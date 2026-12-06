"""Minimax — he never loses at tic-tac-toe.

Before every move he plays every possible game to the end in his head: +1 if he won,
-1 if you won, 0 for a draw. He assumes you play perfectly (min on your turn, max on his)
and takes the move with the best guaranteed result.

Same algorithm as minimax.ts. Run this file to see the numbers from the video.
"""
from __future__ import annotations

LINES = [(0, 1, 2), (3, 4, 5), (6, 7, 8), (0, 3, 6), (1, 4, 7), (2, 5, 8), (0, 4, 8), (2, 4, 6)]


def winner(board: list[str | None]) -> str | None:
    for a, b, c in LINES:
        if board[a] and board[a] == board[b] == board[c]:
            return board[a]
    return None


def other(player: str) -> str:
    return "O" if player == "X" else "X"


def minimax(board: list[str | None], turn: str, me: str) -> tuple[int, int]:
    """(score for `me`, finished games looked through). Plain minimax, every game to the end."""
    won = winner(board)
    if won:
        return (1 if won == me else -1), 1
    if all(board):
        return 0, 1
    scores, games = [], 0
    for i in range(9):
        if board[i] is None:
            board[i] = turn
            score, seen = minimax(board, other(turn), me)
            board[i] = None
            scores.append(score)
            games += seen
    # His turn: the best for him. Your turn: he expects the worst for him.
    return (max(scores) if turn == me else min(scores)), games


def best_move(board: list[str | None], me: str) -> int:
    best_cell, best_score = -1, -2
    for i in range(9):
        if board[i] is None:
            board[i] = me
            score, _ = minimax(board, other(me), me)
            board[i] = None
            if score > best_score:
                best_cell, best_score = i, score
    return best_cell


if __name__ == "__main__":
    score, games = minimax([None] * 9, "X", "X")
    print(f"empty board: {games} games, perfect play gives {score} (0 = draw)")   # 255168, 0
    board = ["X", None, None, None, None, None, None, None, None]
    print("you took a corner, he answers:", best_move(board, "O"))               # 4, the centre
