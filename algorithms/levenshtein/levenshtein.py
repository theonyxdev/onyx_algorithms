"""Levenshtein distance — he knows what you meant to type.

How many single-letter edits (replace, insert, delete; each costs 1) turn one word into another.
Cell [i][j] of the table is the distance between the first i letters of `typed` and the first j
letters of `word`; every cell takes the cheapest of its three neighbours.

Same algorithm as levenshtein.ts. Run this file to see the example from the video.
"""
from __future__ import annotations


def edit_table(typed: str, word: str) -> list[list[int]]:
    table = [[j if i == 0 else i if j == 0 else 0 for j in range(len(word) + 1)] for i in range(len(typed) + 1)]
    for i in range(1, len(typed) + 1):
        for j in range(1, len(word) + 1):
            table[i][j] = min(
                table[i - 1][j] + 1,                                     # delete a letter you typed
                table[i][j - 1] + 1,                                     # insert a missing letter
                table[i - 1][j - 1] + (typed[i - 1] != word[j - 1]),     # keep it, or replace it
            )
    return table


def distance(typed: str, word: str) -> int:
    return edit_table(typed, word)[-1][-1]


def rank(typed: str, dictionary: list[str]) -> list[tuple[str, int]]:
    """Dictionary words, closest first; equal distances keep dictionary order (put common words first)."""
    scored = [(word, distance(typed.lower(), word)) for word in dictionary]
    return sorted(scored, key=lambda pair: pair[1])     # sorted() is stable


VIDEO_DICTIONARY = ["привет", "предмет", "примет", "пример", "проект", "совет"]

if __name__ == "__main__":
    for word, d in rank("превет", VIDEO_DICTIONARY):
        print(f"{word:8} {d}")
    print()
    for row in edit_table("превет", "привет"):
        print(" ".join(str(n) for n in row))
