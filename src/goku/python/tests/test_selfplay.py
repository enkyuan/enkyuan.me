import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from goku.__main__ import main, parse_move, replay
from goku.model import Pass, Play
from goku.rng import seeded_rng
from goku.selfplay import is_rollout_count, rollouts, self_play


class SelfPlayTest(unittest.TestCase):
    def test_same_seed_same_game(self):
        a, b = self_play(42), self_play(42)
        self.assertGreater(a.final.move_number, 10)
        self.assertEqual(a.final.board, b.final.board)
        self.assertEqual(a.winner, b.winner)

    def test_rng_matches_mulberry32(self):
        # First outputs of mulberry32(1) in JavaScript.
        rng = seeded_rng(1)
        self.assertEqual(
            [rng() for _ in range(3)], [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]
        )

    def test_only_the_offered_rollout_counts(self):
        self.assertTrue(is_rollout_count(16))
        for value in (15, "16", True, 16.0):
            self.assertFalse(is_rollout_count(value))
        with self.assertRaises(ValueError):
            rollouts(5, 1)


class CommandLineTest(unittest.TestCase):
    def test_parses_moves(self):
        self.assertEqual(parse_move("e5", 9), Play(40))
        self.assertIsInstance(parse_move(" PASS ", 9), Pass)
        self.assertIsNone(parse_move("Z9", 9))

    def test_replay_reads_moves_and_reports_bad_lines(self):
        out = io.StringIO()
        state = replay(["# opening", "E5", "", "C3", "pass"], out)
        self.assertEqual(state.move_number, 3)
        self.assertIn("X", out.getvalue())
        with self.assertRaisesRegex(ValueError, "Line 2"):
            replay(["E5", "E5"], io.StringIO())

    def test_rollouts_write_a_csv(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "games.csv"
            with contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(main(["rollouts", "4", "--seed", "1", "--out", str(path)]), 0)
            lines = path.read_text(encoding="utf-8").splitlines()
            self.assertEqual(lines[0], "seed,moves,winner,margin")
            self.assertEqual(len(lines), 5)


if __name__ == "__main__":
    unittest.main()
