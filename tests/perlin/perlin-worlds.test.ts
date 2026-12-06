import assert from 'node:assert/strict';
import {describe, it} from 'node:test';
import {buildWorld, colourOf, parseSeed, randomSeed, SEA} from '../../visualizations/perlin/perlin-worlds.ts';

describe('Perlin worlds', () => {
  it('builds the same world, peak and water for the same seed', () => {
    const a = buildWorld(2026, 64), b = buildWorld(2026, 64);
    assert.deepEqual([a.peak, a.water], [b.peak, b.water]);
    assert.deepEqual(a.pixels, b.pixels);
    assert.equal(a.pixels.length, 64 * 64 * 4);
  });

  it('gives other seeds other peaks', () => {
    const peaks = new Set([1, 2, 3, 4, 5, 6].map(s => buildWorld(s, 64).peak));
    assert.ok(peaks.size > 1);
  });

  it('keeps numbers sane', () => {
    for (const seed of [1, 99, 12345]) {
      const w = buildWorld(seed, 64);
      assert.ok(w.peak > 1000 && w.peak < 9000, `${w.peak}`);
      assert.ok(w.water >= 0 && w.water <= 100);
    }
  });

  it('colours water below the sea and snow on top', () => {
    assert.deepEqual(colourOf(SEA - 0.01), colourOf(0.4));
    assert.deepEqual(colourOf(0.99), [238, 242, 245]);
  });

  it('accepts only whole seeds in range', () => {
    assert.equal(parseSeed(' 2026 '), 2026);
    assert.equal(parseSeed('0'), null);
    assert.equal(parseSeed('abc'), null);
    assert.equal(parseSeed('1.5'), null);
    const s = randomSeed();
    assert.ok(s >= 1 && s <= 999_999);
  });
});
