"""Area (Chinese-style) scoring."""

from __future__ import annotations

from dataclasses import dataclass

from .model import Board
from .rules import neighbors


@dataclass(frozen=True)
class AreaScore:
    black_stones: int
    black_territory: int
    white_stones: int
    white_territory: int
    #: Empty points that touch both colours, or no stones at all.
    neutral: int
    #: Black area minus White area minus komi. Positive means Black leads.
    margin: float


def area_score(board: Board, size: int, komi: float) -> AreaScore:
    """Stones on the board plus empty regions bordered by one colour only.

    Dead stones are not removed, so mid-game numbers are an estimate.
    """
    stones: dict[str, int] = {"black": 0, "white": 0}
    territory: dict[str, int] = {"black": 0, "white": 0}
    neutral = 0
    visited: set[int] = set()

    for i, point in enumerate(board):
        if point is not None:
            stones[point] += 1
            continue
        if i in visited:
            continue

        # Flood-fill the empty region around i, noting which colours border it.
        region: list[int] = []
        borders: set[str] = set()
        stack = [i]
        while stack:
            current = stack.pop()
            if current in visited:
                continue
            visited.add(current)
            region.append(current)
            for n in neighbors(current, size):
                p = board[n]
                if p is None:
                    if n not in visited:
                        stack.append(n)
                else:
                    borders.add(p)

        if len(borders) == 1:
            territory[next(iter(borders))] += len(region)
        else:
            neutral += len(region)

    black_area = stones["black"] + territory["black"]
    white_area = stones["white"] + territory["white"]
    return AreaScore(
        black_stones=stones["black"],
        black_territory=territory["black"],
        white_stones=stones["white"],
        white_territory=territory["white"],
        neutral=neutral,
        margin=black_area - white_area - komi,
    )
