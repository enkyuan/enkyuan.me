import io
import unittest

from goku.__main__ import play, replay


class ReplayTest(unittest.TestCase):
    def test_a_point_off_the_board_names_the_rule(self):
        with self.assertRaisesRegex(
            ValueError, r"^Line 2: K5 is illegal\. That point is not on the board\.$"
        ):
            replay(["E5", "K5"], io.StringIO())

    def test_text_that_is_not_a_point_is_not_a_move(self):
        with self.assertRaisesRegex(ValueError, r"^Line 1: 'hello' is not a move$"):
            replay(["hello"], io.StringIO())


class PlayTest(unittest.TestCase):
    def test_a_point_off_the_board_names_the_rule_and_asks_again(self):
        out = io.StringIO()
        play(3, io.StringIO("E10\nE5\nquit\n"), out)
        text = out.getvalue()
        self.assertIn("That point is not on the board.", text)
        self.assertNotIn("is not a move", text)
        self.assertIn("Black played E5.", text)


if __name__ == "__main__":
    unittest.main()
