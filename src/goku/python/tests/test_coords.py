import unittest

from goku.coords import from_label, looks_like_label, to_label


class CoordsTest(unittest.TestCase):
    def test_round_trips_every_point_and_skips_i(self):
        for index in range(81):
            self.assertEqual(from_label(to_label(index, 9), 9), index)
        self.assertEqual(to_label(0, 9), "A9")
        self.assertEqual(to_label(8, 9), "J9")

    def test_rejects_labels_off_the_board(self):
        for label in ("I5", "K5", "A0", "A10", "", "E", "55"):
            self.assertIsNone(from_label(label, 9), label)
        self.assertEqual(from_label(" e5 ", 9), 40)

    def test_tells_points_off_the_board_from_text_that_is_not_a_point(self):
        for label in ("K5", "E10", "t19", " A0 "):
            self.assertTrue(looks_like_label(label), label)
        for label in ("I5", "Z9", "hello", "", "55", "pass"):
            self.assertFalse(looks_like_label(label), label)


if __name__ == "__main__":
    unittest.main()
