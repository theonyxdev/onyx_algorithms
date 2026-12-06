/**
 * "Fool Levenshtein": the rules of the game around algorithms/dynamic-programming/levenshtein.
 * No DOM here: the website draws the table and the input, this file decides who won.
 *
 * You get a word and type it with a typo (one or two edits away, otherwise it is not a typo).
 * He ranks his dictionary by distance to what you typed. If his first guess is your word, he wins;
 * if a typo makes another word look closer, you fooled him.
 */
import {distance, editTable, type Guess, rank} from '#algorithms/dynamic-programming/levenshtein/levenshtein';

/** His dictionary. Common words first: on equal distance he picks the earlier one, like a real spell checker. */
export const DICTIONARY: readonly string[] = [
  'привет', 'пока', 'дом', 'кот', 'код', 'мама', 'папа', 'друг', 'день', 'ночь', 'вода', 'сон', 'сын', 'сыр',
  'рот', 'нос', 'лес', 'лиса', 'рука', 'река', 'мука', 'муха', 'лето', 'лото', 'зима', 'дым', 'том', 'сом',
  'кит', 'кость', 'гость', 'трость', 'мост', 'пост', 'рост', 'хвост', 'лук', 'жук', 'сук', 'звук', 'банк',
  'бант', 'танк', 'парк', 'марка', 'рама', 'гора', 'нора', 'пора', 'кора', 'игра', 'икра', 'дыра', 'пила',
  'сила', 'вилка', 'булка', 'полка', 'палка', 'галка', 'ложка', 'кошка', 'мошка', 'крошка', 'окно', 'кино',
  'вино', 'пример', 'примет', 'предмет', 'проект', 'совет', 'ответ', 'привод', 'приют', 'балка', 'белка',
  'телефон', 'сервер', 'сервис', 'память', 'пароль', 'король', 'тополь', 'роль', 'соль', 'боль', 'моль',
  'программа', 'граната', 'гранит', 'магнит', 'монитор', 'мотор', 'ротор', 'автор', 'вектор', 'сектор',
  'доктор', 'трактор', 'клавиша', 'мышка', 'вышка', 'шишка', 'книжка', 'фишка', 'ошибка', 'улыбка', 'рыбка',
];

/** Words worth playing: each has another word within two edits, so fooling him is possible. */
export const TARGETS: readonly string[] = DICTIONARY.filter(w => w.length >= 4 && DICTIONARY.some(o => o !== w && distance(w, o) <= 2));

export const MAX_EDITS = 2;

export type Verdict =
  | {readonly kind: 'empty'}
  | {readonly kind: 'same'}                       // typed the word itself
  | {readonly kind: 'too-far'; readonly edits: number} // not a typo any more
  | {readonly kind: 'he-wins'; readonly edits: number}
  | {readonly kind: 'you-win'; readonly edits: number; readonly guess: string};

export interface Round {
  readonly target: string;
  readonly typed: string;
  readonly verdict: Verdict;
  /** His top guesses, closest first. */
  readonly guesses: readonly Guess[];
  /** The table between what you typed and his first guess. */
  readonly table: number[][];
}

export function pickTarget(previous?: string, random = Math.random): string {
  const pool = TARGETS.filter(w => w !== previous);
  return pool[Math.floor(random() * pool.length)];
}

export function judge(target: string, typed: string): Round {
  const text = typed.trim().toLowerCase();
  const guesses = text ? rank(text, DICTIONARY).slice(0, 5) : [];
  const top = guesses[0]?.word ?? target;
  const table = editTable(text, top);
  const edits = distance(text, target);
  const verdict: Verdict =
    !text ? {kind: 'empty'}
    : edits === 0 ? {kind: 'same'}
    : edits > MAX_EDITS ? {kind: 'too-far', edits}
    : top === target ? {kind: 'he-wins', edits}
    : {kind: 'you-win', edits, guess: top};
  return {target, typed: text, verdict, guesses, table};
}
