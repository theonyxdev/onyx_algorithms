"""Perlin noise — he builds whole worlds out of one number.

Plain random numbers give static. Perlin puts a random slope (gradient) at every grid corner
and blends between them smoothly, so neighbours get similar heights: hills, not static.
Smaller, weaker layers on top (octaves) turn hills into mountains. Same seed, same world.

Same algorithm as perlin.ts (same random generator, so the same seed gives the same numbers).
Run this file to print a small ASCII world.
"""
from __future__ import annotations

import math


def seeded_random(seed: int):
    """mulberry32: the same seed always gives the same sequence in 0…1."""
    a = seed & 0xFFFFFFFF

    def imul(x: int, y: int) -> int:
        return (x * y) & 0xFFFFFFFF

    def next_value() -> float:
        nonlocal a
        a = (a + 0x6D2B79F5) & 0xFFFFFFFF
        t = a
        t = imul(t ^ (t >> 15), t | 1)
        t ^= (t + imul(t ^ (t >> 7), t | 61)) & 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296

    return next_value


def fade(t: float) -> float:
    return t * t * t * (t * (t * 6 - 15) + 10)


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * t


R = math.sqrt(0.5)
GX = [1, -1, 0, 0, R, -R, R, -R]
GY = [0, 0, 1, -1, R, R, -R, -R]


class Perlin:
    def __init__(self, seed: int):
        random = seeded_random(seed)
        perm = list(range(256))
        for i in range(255, 0, -1):            # Fisher–Yates shuffle
            j = math.floor(random() * (i + 1))
            perm[i], perm[j] = perm[j], perm[i]
        self.p = perm + perm
        self.slopes = [random() * 2 - 1 for _ in range(256)]

    def _hash(self, x: int, y: int = 0) -> int:
        return self.p[self.p[x & 255] + (y & 255)]

    def noise1(self, x: float) -> float:
        i = math.floor(x)
        t = x - i
        s0, s1 = self.slopes[self._hash(i)], self.slopes[self._hash(i + 1)]
        return lerp(s0 * t, s1 * (t - 1), fade(t)) * 2

    def noise2(self, x: float, y: float) -> float:
        xi, yi = math.floor(x), math.floor(y)
        xf, yf = x - xi, y - yi
        u, v = fade(xf), fade(yf)

        def dot(h: int, dx: float, dy: float) -> float:
            return GX[h & 7] * dx + GY[h & 7] * dy

        a = lerp(dot(self._hash(xi, yi), xf, yf), dot(self._hash(xi + 1, yi), xf - 1, yf), u)
        b = lerp(dot(self._hash(xi, yi + 1), xf, yf - 1), dot(self._hash(xi + 1, yi + 1), xf - 1, yf - 1), u)
        return lerp(a, b, v) * math.sqrt(2)


def layered(noise: Perlin, x: float, y: float, octaves: int) -> float:
    """Octaves: each layer twice as fine and half as strong, normalised to about −1…1."""
    amplitude = frequency = 1.0
    total = value = 0.0
    for _ in range(octaves):
        value += noise.noise2(x * frequency, y * frequency) * amplitude
        total += amplitude
        amplitude *= 0.5
        frequency *= 2
    return value / total


def height_map(seed: int, size: int, octaves: int, cells: int = 4) -> list[float]:
    noise = Perlin(seed)
    """Heights around 0.5, mostly within 0…1, not cut off (same as perlin.ts)."""
    return [0.5 + layered(noise, x / size * cells, y / size * cells, octaves) * 0.85
            for y in range(size) for x in range(size)]


if __name__ == "__main__":
    size = 48
    world = height_map(2026, size, 5)
    for y in range(0, size, 2):
        print("".join(" ~-=+*#@"[min(7, max(0, int(h * 8)))] for h in world[y * size:(y + 1) * size]))
