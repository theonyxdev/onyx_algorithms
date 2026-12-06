import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "graphs" / "dijkstra"))

from dijkstra import Road, dijkstra  # noqa: E402

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "city-map.json").read_text(encoding="utf-8"))
ROADS = [Road(*r) for r in FIXTURE["roads"]]


class DijkstraTest(unittest.TestCase):
    def test_detour_from_the_video(self):
        route = dijkstra(ROADS, "you", "home")
        self.assertEqual(route.path, FIXTURE["expected"]["path"])
        self.assertEqual(route.minutes, FIXTURE["expected"]["minutes"])

    def test_settles_closest_first(self):
        self.assertEqual(dijkstra(ROADS, "you", "home").settled, FIXTURE["expected"]["settled"])

    def test_unreachable_and_negative(self):
        self.assertIsNone(dijkstra(ROADS + [Road("X", "Y", 1)], "you", "X").path)
        with self.assertRaises(ValueError):
            dijkstra([Road("a", "b", -1)], "a", "b")


if __name__ == "__main__":
    unittest.main()
