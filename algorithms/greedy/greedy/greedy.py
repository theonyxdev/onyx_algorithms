"""Greedy change-making — he hands you your change. And sometimes gets it wrong.

The rule: always take the largest coin that still fits, until nothing is left.
With rubles, euros or dollars this always gives the fewest coins. With old British pennies
(1, 3, 6, 12, 24, 30) and 48 it does not: greedy 30 + 12 + 6, best 24 + 24.

Same algorithm as greedy.ts. Run this file to see the example from the video.
"""
from __future__ import annotations


def greedy_change(coins: list[int], amount: int) -> list[int] | None:
    """Largest coins first. None when he gets stuck (no coin fits what is left)."""
    picked = []
    left = amount
    for coin in sorted(coins, reverse=True):
        while coin <= left:
            left -= coin
            picked.append(coin)
    return picked if left == 0 else None


def fewest_coins(coins: list[int], amount: int) -> list[int] | None:
    """The fewest coins that make the amount exactly; best[x] is built from best[x - coin] + 1."""
    best = [0] + [float("inf")] * amount
    last = [0] * (amount + 1)
    for x in range(1, amount + 1):
        for coin in coins:
            if coin <= x and best[x - coin] + 1 < best[x]:
                best[x] = best[x - coin] + 1
                last[x] = coin
    if best[amount] == float("inf"):
        return None
    result = []
    x = amount
    while x > 0:
        result.append(last[x])
        x -= last[x]
    return sorted(result, reverse=True)


def first_mistake(coins: list[int]) -> int | None:
    """Smallest amount where greedy needs more coins than necessary (checked below the two largest coins' sum)."""
    top = sorted(coins, reverse=True)
    limit = top[0] + top[1] if len(top) > 1 else top[0]
    best = [0] + [float("inf")] * limit          # one table for every amount at once
    for x in range(1, limit):
        best[x] = min((best[x - c] + 1 for c in coins if c <= x), default=float("inf"))
        greedy = greedy_change(coins, x)
        if best[x] != float("inf") and (greedy is None or len(greedy) > best[x]):
            return x
    return None


OLD_BRITISH_PENCE = [1, 3, 6, 12, 24, 30]
RUBLES = [1, 2, 5, 10, 50, 100, 200, 500, 1000, 2000, 5000]

if __name__ == "__main__":
    print("greedy:", greedy_change(OLD_BRITISH_PENCE, 48))   # [30, 12, 6]
    print("best:  ", fewest_coins(OLD_BRITISH_PENCE, 48))    # [24, 24]
    print("first mistake with old pence:", first_mistake(OLD_BRITISH_PENCE))  # 48
    print("first mistake with rubles:   ", first_mistake(RUBLES))             # None
