"""The game's data. Every value is immutable: rules return a new GameState, never change one."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Literal, TypeAlias

Color: TypeAlias = Literal["black", "white"]
#: One intersection: a colour, or None when empty.
Point: TypeAlias = Color | None
#: Row-major, size * size long. Index 0 is the top-left intersection (A9 on 9x9).
Board: TypeAlias = tuple[Point, ...]

IllegalReason: TypeAlias = Literal["out-of-range", "occupied", "suicide", "superko", "game-over"]


@dataclass(frozen=True)
class Play:
    """A stone on `index`."""

    index: int


@dataclass(frozen=True)
class Pass:
    """Passing the turn."""


Move: TypeAlias = Play | Pass
PASS = Pass()


@dataclass(frozen=True)
class GameState:
    size: int
    komi: float
    board: Board
    to_play: Color
    #: Stones each colour has captured (prisoners it holds), as (black, white).
    captures: tuple[int, int]
    #: Every whole-board position seen so far, for positional superko.
    seen: frozenset[str]
    move_number: int
    passes_total: int
    passes_consecutive: int


@dataclass(frozen=True)
class Legal:
    """The move was played: the new state and how many stones it captured."""

    state: GameState
    captured: int = 0


@dataclass(frozen=True)
class Illegal:
    """The move was refused, and why."""

    reason: IllegalReason


PlayResult: TypeAlias = Legal | Illegal
