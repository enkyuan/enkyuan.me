import unittest

from goku.coords import from_label
from goku.model import PASS, GameState, Illegal, Legal, Play, PlayResult
from goku.rules import apply_move, group_at, is_over, new_game, play


def at(label: str) -> int:
    index = from_label(label, 9)
    assert index is not None, label
    return index


def legal(result: PlayResult) -> Legal:
    assert isinstance(result, Legal), result
    return result


def reason(result: PlayResult) -> str | None:
    return result.reason if isinstance(result, Illegal) else None


def setup(moves: list[str | None]) -> GameState:
    """Plays labels in order (None for a pass) and returns the state."""
    state = new_game()
    for label in moves:
        state = legal(apply_move(state, PASS if label is None else Play(at(label)))).state
    return state


class RulesTest(unittest.TestCase):
    def test_rejects_bad_sizes(self):
        for size in (4, 20, 9.5, True):
            with self.assertRaises(ValueError):
                new_game(size)  # ty: ignore[invalid-argument-type]

    def test_captures_a_surrounded_stone(self):
        # White E5 is surrounded by Black on E6, D5, F5 and finally E4.
        state = setup(["E6", "E5", "D5", None, "F5", None])
        result = legal(play(state, at("E4")))
        self.assertEqual(result.captured, 1)
        self.assertIsNone(result.state.board[at("E5")])
        self.assertEqual(result.state.captures, (1, 0))

    def test_never_mutates_the_state(self):
        state = new_game()
        before = state.board
        play(state, at("E5"))
        self.assertEqual(state.board, before)
        self.assertEqual(state.move_number, 0)

    def test_rejects_occupied_out_of_range_and_suicide(self):
        state = setup(["E5"])
        self.assertEqual(reason(play(state, at("E5"))), "occupied")
        self.assertEqual(reason(play(state, 81)), "out-of-range")
        self.assertEqual(reason(play(state, -1)), "out-of-range")
        # White at A9 with Black on B9 and A8 is suicide.
        corner = setup(["B9", None, "A8"])
        self.assertEqual(reason(play(corner, at("A9"))), "suicide")

    def test_rejects_an_immediate_ko_recapture(self):
        # Black D5 captures White E5; White retaking at E5 would repeat the position.
        state = setup(["E6", "D6", "F5", "C5", "E4", "D4", "A1", "E5", "D5"])
        self.assertEqual(reason(play(state, at("E5"))), "superko")

    def test_two_passes_end_the_game(self):
        state = setup([None, None])
        self.assertTrue(is_over(state))
        self.assertEqual(reason(apply_move(state, PASS)), "game-over")
        self.assertEqual(reason(play(state, at("E5"))), "game-over")

    def test_group_at_follows_connected_stones(self):
        state = setup(["E5", None, "E4", None])
        stones, liberties = group_at(state.board, 9, at("E5"))
        self.assertEqual(stones, {at("E5"), at("E4")})
        self.assertEqual(len(liberties), 6)


if __name__ == "__main__":
    unittest.main()
