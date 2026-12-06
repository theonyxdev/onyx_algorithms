import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "greedy" / "greedy"))

from greedy import fewest_coins, first_mistake, greedy_change  # noqa: E402

FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "change.json").read_text(encoding="utf-8"))


class GreedyTest(unittest.TestCase):
    def test_example_from_the_video(self):
        coins, amount = FIXTURE["oldBritishPence"], FIXTURE["amount"]
        self.assertEqual(greedy_change(coins, amount), FIXTURE["expected"]["greedy"])
        self.assertEqual(fewest_coins(coins, amount), FIXTURE["expected"]["best"])
        self.assertEqual(first_mistake(coins), FIXTURE["expected"]["firstMistake"])

    def test_never_wrong_with_real_coins(self):
        for coins in FIXTURE["canonical"].values():
            self.assertIsNone(first_mistake(coins))

    def test_stuck_without_a_coin_of_one(self):
        self.assertIsNone(greedy_change([4, 5], 8))
        self.assertEqual(fewest_coins([4, 5], 8), [4, 4])


if __name__ == "__main__":
    unittest.main()
