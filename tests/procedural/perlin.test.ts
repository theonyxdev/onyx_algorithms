import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describe, it} from 'node:test';
import {fade, heightMap, layered, perlin, seededRandom} from '../../algorithms/procedural/perlin/perlin.ts';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/perlin.json', import.meta.url), 'utf8'));
const close = (a: number, b: number, eps = 1e-12) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);

describe('Perlin noise', () => {
  it('gives the same numbers for the same seed (pinned, Python checks the same file)', () => {
    const r = seededRandom(fixture.seed);
    for (const v of fixture.random) close(r(), v);
    const n = perlin(fixture.seed);
    for (const [x, y, v] of fixture.noise2) close(n.noise2(x, y), v);
    for (const [x, v] of fixture.noise1) close(n.noise1(x), v);
    close([...heightMap(fixture.seed, 32, 5)].reduce((a, b) => a + b, 0), fixture.heightMap32x5Sum, 1e-3);
  });

  it('builds a different world from a different seed', () => {
    const a = heightMap(1, 32, 5), b = heightMap(2, 32, 5);
    assert.ok(a.some((h, i) => Math.abs(h - b[i]) > 0.05));
    assert.deepEqual([...heightMap(7, 16, 3)], [...heightMap(7, 16, 3)]);
  });

  it('is zero at every grid corner: the slope is there, the height is not', () => {
    const n = perlin(42);
    for (let x = -3; x <= 3; x++) {
      close(n.noise1(x), 0);
      for (let y = -3; y <= 3; y++) close(n.noise2(x, y), 0);
    }
  });

  it('is smooth: a tiny step changes the height a tiny bit, unlike plain random numbers', () => {
    const n = perlin(3);
    for (let i = 0; i < 1000; i++) {
      const x = i * 0.0137, y = i * 0.0091;
      assert.ok(Math.abs(n.noise2(x + 0.001, y) - n.noise2(x, y)) < 0.01);
    }
  });

  it('stays in about −1…1, also with many layers', () => {
    const n = perlin(9);
    for (let i = 0; i < 5000; i++) {
      const v = layered(n, (i % 97) * 0.173, Math.floor(i / 97) * 0.211, 1 + (i % 6));
      assert.ok(v >= -1 && v <= 1, `${v}`);
    }
  });

  it('fades with zero slope at both ends', () => {
    close(fade(0), 0);
    close(fade(1), 1);
    close(fade(0.5), 0.5);
    assert.ok(fade(0.001) < 1e-8 && 1 - fade(0.999) < 1e-8);
  });
});
