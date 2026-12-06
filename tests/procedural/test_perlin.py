import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "procedural" / "perlin"))

from perlin import Perlin, height_map, seeded_random  # noqa: E402

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "perlin.json").read_text(encoding="utf-8"))


class PerlinTest(unittest.TestCase):
    def test_same_numbers_as_typescript(self):
        r = seeded_random(FIXTURE["seed"])
        for v in FIXTURE["random"]:
            self.assertAlmostEqual(r(), v, places=12)
        n = Perlin(FIXTURE["seed"])
        for x, y, v in FIXTURE["noise2"]:
            self.assertAlmostEqual(n.noise2(x, y), v, places=12)
        for x, v in FIXTURE["noise1"]:
            self.assertAlmostEqual(n.noise1(x), v, places=12)
        self.assertAlmostEqual(sum(height_map(FIXTURE["seed"], 32, 5)), FIXTURE["heightMap32x5Sum"], places=3)

    def test_zero_at_grid_corners(self):
        n = Perlin(42)
        for x in range(-3, 4):
            self.assertAlmostEqual(n.noise1(x), 0, places=12)
            for y in range(-3, 4):
                self.assertAlmostEqual(n.noise2(x, y), 0, places=12)


if __name__ == "__main__":
    unittest.main()
