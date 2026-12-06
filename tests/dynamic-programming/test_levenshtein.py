import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "dynamic-programming" / "levenshtein"))

from levenshtein import distance, edit_table, rank  # noqa: E402

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "typo.json").read_text(encoding="utf-8"))


class LevenshteinTest(unittest.TestCase):
    def test_guess_from_the_video(self):
        self.assertEqual(rank(FIXTURE["typed"], FIXTURE["dictionary"])[0][0], FIXTURE["expected"]["guess"])

    def test_distances_from_the_video(self):
        for word, d in FIXTURE["expected"]["distances"].items():
            self.assertEqual(distance(FIXTURE["typed"], word), d)

    def test_each_edit_costs_one(self):
        self.assertEqual(distance("кот", "кит"), 1)
        self.assertEqual(distance("кот", "крот"), 1)
        self.assertEqual(distance("крот", "кот"), 1)
        self.assertEqual(distance("kitten", "sitting"), 3)

    def test_table_corner(self):
        self.assertEqual(edit_table("превет", "привет")[-1][-1], 1)


if __name__ == "__main__":
    unittest.main()
