import unittest

from goku.coords import from_label, to_label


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


if __name__ == "__main__":
    unittest.main()
