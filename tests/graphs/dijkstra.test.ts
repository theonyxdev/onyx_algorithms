import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {dijkstra, type Road, routeMinutes} from '../../algorithms/graphs/dijkstra/dijkstra.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/city-map.json', import.meta.url), 'utf8'));
const roads: Road[] = fixture.roads.map(([from, to, minutes]: [string, string, number]) => ({from, to, minutes}));

describe('Dijkstra', () => {
  it('takes the detour from the video: 12 minutes instead of 20', () => {
    const route = dijkstra(roads, 'you', 'home');
    assert.deepEqual(route.path, fixture.expected.path);
    assert.equal(route.minutes, fixture.expected.minutes);
    assert.equal(routeMinutes(roads, ['you', 'centre', 'home']), fixture.expected.straight);
  });

  it('settles crossroads closest first, in the order shown in the video', () => {
    const settled = dijkstra(roads, 'you', 'home').steps.filter(s => s.kind === 'settle').map(s => s.node);
    assert.deepEqual(settled, fixture.expected.settled);
  });

  it('rewrites the label at home from 20 to 12', () => {
    const home = dijkstra(roads, 'you', 'home').steps.filter(s => s.kind === 'label' && s.node === 'home');
    assert.deepEqual(home.map(s => s.minutes), [20, 12]);
  });

  it('agrees with every simple route you could pick by hand', () => {
    const best = dijkstra(roads, 'you', 'home').minutes!;
    const nodes = [...new Set(roads.flatMap(r => [r.from, r.to]))];
    const walk = (path: string[]): void => {
      const last = path.at(-1)!;
      if (last === 'home') { assert.ok(routeMinutes(roads, path)! >= best); return; }
      for (const n of nodes) if (!path.includes(n) && routeMinutes(roads, [last, n]) !== null) walk([...path, n]);
    };
    walk(['you']);
  });

  it('returns no route to an island and refuses negative times', () => {
    assert.equal(dijkstra([...roads, {from: 'X', to: 'Y', minutes: 1}], 'you', 'X').path, null);
    assert.throws(() => dijkstra([{from: 'a', to: 'b', minutes: -1}], 'a', 'b'), RangeError);
  });
});
