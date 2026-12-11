"""Goku against itself: one seeded game, or a batch of them (rollouts)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, TypeAlias

from .model import Color, GameState, Illegal
from .player import choose_move
from .rng import seeded_rng
from .rules import apply_move, is_over, new_game
from .scoring import area_score

#: Rollout sizes on offer. Anything else is rejected.
ROLLOUT_COUNTS = (4, 16, 64)
#: Hard stop, so a game that never reaches two passes still ends.
MAX_MOVES = 200


#: "draw" when the area margin is exactly 0 (jigo), which integer komi allows.
Winner: TypeAlias = Color | Literal["draw"]


@dataclass(frozen=True)
class GameRecord:
    seed: int
    final: GameState
    winner: Winner
    margin: float


def is_rollout_count(value: object) -> bool:
    """True only for an int in ROLLOUT_COUNTS (bools are rejected)."""
    return isinstance(value, int) and not isinstance(value, bool) and value in ROLLOUT_COUNTS


def self_play(seed: int) -> GameRecord:
    """Plays Goku against itself until two passes or MAX_MOVES. Same seed, same game."""
    rng = seeded_rng(seed)
    state = new_game()
    while not is_over(state) and state.move_number < MAX_MOVES:
        result = apply_move(state, choose_move(state, rng))
        if isinstance(result, Illegal):
            raise RuntimeError(f"Goku chose an illegal move ({result.reason}) at move {state.move_number}")
        state = result.state
    margin = area_score(state.board, state.size, state.komi).margin
    winner: Winner = "black" if margin > 0 else "white" if margin < 0 else "draw"
    return GameRecord(seed=seed, final=state, winner=winner, margin=margin)


def rollouts(count: int, seed: int) -> list[GameRecord]:
    """`count` self-play games with seeds seed, seed + 1, ..."""
    if not is_rollout_count(count):
        raise ValueError(f"Rollout count must be one of {', '.join(map(str, ROLLOUT_COUNTS))}, got {count!r}")
    return [self_play(seed + i) for i in range(count)]
