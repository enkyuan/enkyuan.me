"""Text output: the board, the score and rollout tables, for the command window or a file."""

from __future__ import annotations

from collections.abc import Iterable

from .coords import COLUMNS
from .model import GameState
from .player import evaluate
from .rules import is_over
from .scoring import area_score
from .selfplay import GameRecord

STARS_9 = {20, 24, 40, 56, 60}
SYMBOLS = {"black": "X", "white": "O"}


def render_board(state: GameState) -> str:
    """The board with coordinates: X is Black, O is White, + is a star point."""
    size = state.size
    header = "   " + " ".join(COLUMNS[:size])
    lines = [header]
    for row in range(size):
        cells = []
        for col in range(size):
            index = row * size + col
            point = state.board[index]
            if point is not None:
                cells.append(SYMBOLS[point])
            elif size == 9 and index in STARS_9:
                cells.append("+")
            else:
                cells.append(".")
        label = f"{size - row:>2}"
        lines.append(f"{label} {' '.join(cells)} {label}")
    lines.append(header)
    return "\n".join(lines)


def render_status(state: GameState) -> str:
    """Whose turn it is, captures, area score and the win estimate, or the result once the game is over."""
    score = area_score(state.board, state.size, state.komi)
    value = evaluate(state)
    black, white = state.captures
    if score.margin == 0:
        standing = "Even"
    else:
        leader = "Black" if score.margin > 0 else "White"
        verb = "wins" if is_over(state) else "leads"
        standing = f"{leader} {verb} by {abs(score.margin):g}"
    turn = "Game over" if is_over(state) else f"{state.to_play.capitalize()} to play"
    return "\n".join(
        [
            f"Move {state.move_number}, {turn}",
            f"Captured: B {black} · W {white}",
            f"Area: B {score.black_stones + score.black_territory} · "
            f"W {score.white_stones + score.white_territory} · komi {state.komi:g}",
            f"{standing} · win estimate B {value['black']:.0%}",
        ]
    )


def rollout_rows(records: Iterable[GameRecord]) -> list[list[str]]:
    """A header row and one row per game (seed, moves, winner, margin), for the table and the CSV."""
    rows = [["seed", "moves", "winner", "margin"]]
    for record in records:
        rows.append([str(record.seed), str(record.final.move_number), record.winner, f"{record.margin:g}"])
    return rows


def render_table(rows: list[list[str]]) -> str:
    """Columns padded to their widest cell, numbers right-aligned."""
    widths = [max(len(row[c]) for row in rows) for c in range(len(rows[0]))]
    lines = []
    for row in rows:
        cells = []
        for c, cell in enumerate(row):
            numeric = cell.lstrip("-").replace(".", "", 1).isdigit()
            cells.append(cell.rjust(widths[c]) if numeric else cell.ljust(widths[c]))
        lines.append("  ".join(cells).rstrip())
    return "\n".join(lines)
