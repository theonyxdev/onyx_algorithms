import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "graphs" / "astar"))

from astar import Grid, astar, bfs, heuristic  # noqa: E402

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "video-map.json").read_text(encoding="utf-8"))


class AStarTest(unittest.TestCase):
    def setUp(self):
        self.grid = Grid(tuple(FIXTURE["rows"]))
        self.start, self.goal = self.grid.find("E"), self.grid.find("Y")
        self.expected = FIXTURE["expected"]

    def test_shortest_path_on_the_video_map(self):
        result = astar(self.grid, self.start, self.goal)
        self.assertEqual(len(result.path) - 1, self.expected["pathSteps"])
        self.assertEqual(result.path[0], self.start)
        self.assertEqual(result.path[-1], self.goal)

    def test_checks_as_many_cells_as_in_the_video(self):
        self.assertEqual(len(astar(self.grid, self.start, self.goal).checked), self.expected["astarChecked"])
        self.assertEqual(len(bfs(self.grid, self.start, self.goal).checked), self.expected["bfsChecked"])

    def test_path_never_enters_a_wall_or_jumps(self):
        path = astar(self.grid, self.start, self.goal).path
        for a, b in zip(path, path[1:]):
            self.assertNotEqual(self.grid.rows[b[1]][b[0]], "#")
            self.assertEqual(heuristic(a, b), 1)

    def test_no_path_when_walled_in(self):
        boxed = Grid(("E..#Y#", "...###"))
        self.assertIsNone(astar(boxed, boxed.find("E"), boxed.find("Y")).path)


if __name__ == "__main__":
    unittest.main()
