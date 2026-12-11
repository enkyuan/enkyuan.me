import unittest

from goku.rules import new_game
from goku.scoring import area_score


class ScoringTest(unittest.TestCase):
    def test_empty_board_is_all_neutral_and_white_leads_by_komi(self):
        state = new_game()
        score = area_score(state.board, 9, 7)
        self.assertEqual(score.neutral, 81)
        self.assertEqual(score.margin, -7)

    def test_one_stone_owns_the_whole_board(self):
        board = list(new_game().board)
        board[40] = "black"
        score = area_score(tuple(board), 9, 7)
        self.assertEqual((score.black_stones, score.black_territory), (1, 80))
        self.assertEqual(score.margin, 74)

    def test_a_zero_margin_is_a_draw(self):
        # Komi 0 on an empty board: the margin is exactly 0.
        board = new_game().board
        self.assertEqual(area_score(board, 9, 0).margin, 0)

    def test_regions_touching_both_colours_are_neutral(self):
        board = list(new_game().board)
        board[0], board[80] = "black", "white"
        score = area_score(tuple(board), 9, 0)
        self.assertEqual(score.neutral, 79)
        self.assertEqual(score.margin, 0)


if __name__ == "__main__":
    unittest.main()
