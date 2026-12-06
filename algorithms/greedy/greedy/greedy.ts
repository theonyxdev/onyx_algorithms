/**
 * Greedy change-making — he hands you your change. And sometimes gets it wrong.
 *
 * The rule: always take the largest coin that still fits, until nothing is left.
 * With rubles, euros or dollars this always gives the fewest coins. With some coin sets it does not:
 * old British pennies (1, 3, 6, 12, 24, 30) and 48 → greedy 30 + 12 + 6, best 24 + 24.
 *
 * `fewestCoins` is the honest answer (dynamic programming) to compare him against.
 * The visualization in visualizations/greedy imports this file.
 */

/** One move of the greedy cashier: the coin he took and what was still owed after it. */
export interface Pick {
  readonly coin: number;
  readonly left: number;
}

/**
 * Greedy change, largest coins first, with every pick for drawing.
 * Returns null when he gets stuck (no coin fits what is left, e.g. coins 3 and 5 for 4).
 */
export function greedyChange(coins: readonly number[], amount: number): Pick[] | null {
  checkInput(coins, amount);
  const picks: Pick[] = [];
  let left = amount;
  for (const coin of [...coins].sort((a, b) => b - a)) {
    while (coin <= left) {
      left -= coin;
      picks.push({coin, left});
    }
  }
  return left === 0 ? picks : null;
}

/**
 * The fewest coins that make `amount` exactly, largest first, or null if no combination does.
 * best[x] is the fewest coins for x; every amount is built from a smaller one plus one coin.
 */
export function fewestCoins(coins: readonly number[], amount: number): number[] | null {
  checkInput(coins, amount);
  const best = new Array<number>(amount + 1).fill(Infinity);
  const last = new Array<number>(amount + 1).fill(0);
  best[0] = 0;
  for (let x = 1; x <= amount; x++) {
    for (const coin of coins) {
      if (coin <= x && best[x - coin] + 1 < best[x]) {
        best[x] = best[x - coin] + 1;
        last[x] = coin;
      }
    }
  }
  if (best[amount] === Infinity) return null;
  const result: number[] = [];
  for (let x = amount; x > 0; x -= last[x]) result.push(last[x]);
  return result.sort((a, b) => b - a);
}

/**
 * The smallest amount where greedy uses more coins than necessary, or null if there is none.
 * For coin sets that include 1: if greedy is ever wrong, it is already wrong below the sum of
 * the two largest coins (Kozen & Zaks, 1994), so that is all we need to check.
 */
export function firstMistake(coins: readonly number[]): number | null {
  const sorted = [...coins].sort((a, b) => b - a);
  const limit = sorted.length > 1 ? sorted[0] + sorted[1] : sorted[0];
  const best = [0]; // one table for every amount at once
  for (let amount = 1; amount < limit; amount++) {
    best[amount] = Math.min(...coins.map(c => (c <= amount ? best[amount - c] + 1 : Infinity)));
    const greedy = greedyChange(coins, amount);
    if (best[amount] !== Infinity && (!greedy || greedy.length > best[amount])) return amount;
  }
  return null;
}

function checkInput(coins: readonly number[], amount: number): void {
  if (!Number.isInteger(amount) || amount < 0) throw new RangeError(`amount must be a whole number ≥ 0, got ${amount}`);
  if (coins.length === 0 || coins.some(c => !Number.isInteger(c) || c <= 0)) {
    throw new RangeError('coins must be whole numbers > 0');
  }
}
