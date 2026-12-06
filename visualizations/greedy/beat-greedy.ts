/**
 * "Beat Greedy": the rules of the game around algorithms/greedy/greedy.
 * No DOM here: the website draws the coins and the tray, this file decides who won.
 *
 * You get a coin set and an amount of change. Tap coins to count it out exactly.
 * He always takes the largest coin that fits. Use fewer coins than him and you win.
 * Most rounds are ones where he is wrong; in the rest the best you can do is a draw.
 */
import {fewestCoins, firstMistake, greedyChange} from '#algorithms/greedy/greedy/greedy';

export interface CoinSet {
  readonly name: string;
  readonly coins: readonly number[];
}

/** Coin sets where greedy is sometimes wrong. The first one is real: British pennies before 1971. */
export const COIN_SETS: readonly CoinSet[] = [
  {name: 'Англия до 1971, пенсы', coins: [1, 3, 6, 12, 24, 30]},
  {name: 'монеты 1, 3, 4', coins: [1, 3, 4]},
  {name: 'монеты 1, 6, 10', coins: [1, 6, 10]},
  {name: 'монеты 1, 7, 10', coins: [1, 7, 10]},
  {name: 'монеты 1, 5, 15, 20', coins: [1, 5, 15, 20]},
  {name: 'монеты 1, 4, 9, 16', coins: [1, 4, 9, 16]},
  {name: 'монеты 1, 5, 12, 25', coins: [1, 5, 12, 25]},
];

/** Kept small so a round takes a handful of taps on a phone. */
export const MAX_AMOUNT = 60;

export interface Round {
  readonly set: CoinSet;
  readonly amount: number;
  /** His change, largest coins first. */
  readonly greedy: readonly number[];
  /** The fewest coins possible. */
  readonly best: readonly number[];
}

export type Verdict =
  | {readonly kind: 'short'; readonly missing: number}
  | {readonly kind: 'over'; readonly extra: number}
  | {readonly kind: 'you-win'; readonly yours: number; readonly his: number}
  | {readonly kind: 'draw'; readonly yours: number; readonly greedyWasRight: boolean}
  | {readonly kind: 'he-wins'; readonly yours: number; readonly his: number};

/** Every amount (up to MAX_AMOUNT) where greedy uses more coins than necessary. */
export function mistakesOf(coins: readonly number[]): number[] {
  const amounts: number[] = [];
  for (let amount = 1; amount <= MAX_AMOUNT; amount++) {
    if (greedyChange(coins, amount)!.length > fewestCoins(coins, amount)!.length) amounts.push(amount);
  }
  return amounts;
}

export function makeRound(set: CoinSet, amount: number): Round {
  return {set, amount, greedy: greedyChange(set.coins, amount)!.map(p => p.coin), best: fewestCoins(set.coins, amount)!};
}

/**
 * A new round: about three in four are amounts where he is wrong, so there is something to beat.
 * `previous` is never repeated.
 */
export function pickRound(previous?: Round, random = Math.random): Round {
  for (;;) {
    const set = COIN_SETS[Math.floor(random() * COIN_SETS.length)];
    const pool = random() < 0.75 ? mistakesOf(set.coins) : range(Math.max(...set.coins) + 1, MAX_AMOUNT);
    const amount = pool[Math.floor(random() * pool.length)];
    if (!previous || previous.set !== set || previous.amount !== amount) return makeRound(set, amount);
  }
}

export function judge(round: Round, picked: readonly number[]): Verdict {
  const sum = picked.reduce((s, c) => s + c, 0);
  if (sum < round.amount) return {kind: 'short', missing: round.amount - sum};
  if (sum > round.amount) return {kind: 'over', extra: sum - round.amount};
  const yours = picked.length, his = round.greedy.length;
  if (yours < his) return {kind: 'you-win', yours, his};
  if (yours === his) return {kind: 'draw', yours, greedyWasRight: his === round.best.length};
  return {kind: 'he-wins', yours, his};
}

/** The smallest amount where he is wrong with this coin set (shown as a hint). */
export const hintFor = (set: CoinSet): number | null => firstMistake(set.coins);

function range(from: number, to: number): number[] {
  return Array.from({length: to - from + 1}, (_, i) => from + i);
}
