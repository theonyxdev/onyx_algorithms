import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "algorithms" / "game-ai" / "minimax"))

from minimax import best_move, minimax  # noqa: E402


class MinimaxTest(unittest.TestCase):
    def test_numbers_from_the_video(self):
        self.assertEqual(minimax([None] * 9, "X", "X"), (0, 255168))

    def test_corner_is_answered_with_the_centre(self):
        self.assertEqual(best_move(["X"] + [None] * 8, "O"), 4)

    def test_wins_and_blocks(self):
        self.assertEqual(best_move(["O", "O", None, "X", "X", None, "X", None, None], "O"), 2)
        self.assertEqual(best_move(["X", "X", None, None, "O", None, None, None, None], "O"), 2)


if __name__ == "__main__":
    unittest.main()
