"""The Goku player: scores each legal move that doesn't fill its own eye, then samples one weighted
towards the best, or passes when every move scores below PASS_THRESHOLD."""

from __future__ import annotations

import math

from .model import PASS, Board, Color, GameState, Legal, Move, Play
from .rng import Rng
from .rules import group_at, is_over, neighbors, opponent, play
from .scoring import area_score

#: Lower is greedier. At 1 the player still picks strong moves, but games diverge.
TEMPERATURE = 1
#: Goku passes when its best move scores below this.
PASS_THRESHOLD = -2
#: Area margin (points) that maps to roughly a 73% win estimate.
VALUE_SCALE = 6


def is_own_eye(board: Board, size: int, index: int, color: Color) -> bool:
    """A point whose every orthogonal neighbour is `color` (or the edge). Filling it wastes an eye."""
    return all(board[n] == color for n in neighbors(index, size))


def score_candidates(state: GameState) -> list[tuple[int, float]]:
    """(index, score) for every legal move that doesn't fill Goku's own eye. Higher is better."""
    board, size, color = state.board, state.size, state.to_play
    enemy = opponent(color)
    center = (size - 1) / 2
    candidates: list[tuple[int, float]] = []

    for index in range(len(board)):
        if board[index] is not None or is_own_eye(board, size, index, color):
            continue
        result = play(state, index)
        if not isinstance(result, Legal):
            continue
        after = result.state.board

        score = 8 * result.captured

        own_liberties = len(group_at(after, size, index)[1])
        if own_liberties == 1:
            score -= 6
        else:
            score += 0.5 * min(own_liberties, 4)

        for n in neighbors(index, size):
            if after[n] == enemy and len(group_at(after, size, n)[1]) == 1:
                score += 2
            elif board[n] == color and len(group_at(board, size, n)[1]) == 1:
                # This neighbour was in atari before the move; the move rescued it.
                score += 5 if own_liberties > 1 else 0

        row, col = divmod(index, size)
        distance = math.hypot(row - center, col - center) / math.hypot(center, center)
        score += 0.6 * (1 - distance)
        on_edge = row == 0 or col == 0 or row == size - 1 or col == size - 1
        if on_edge and state.move_number < 20:
            score -= 1.5

        candidates.append((index, score))
    return candidates


def choose_move(state: GameState, rng: Rng) -> Move:
    """Samples a move from softmax(score / TEMPERATURE). Passes when nothing is worth playing."""
    if is_over(state):
        return PASS
    candidates = score_candidates(state)
    if not candidates:
        return PASS
    best = max(score for _, score in candidates)
    if best < PASS_THRESHOLD:
        return PASS

    weights = [math.exp((score - best) / TEMPERATURE) for _, score in candidates]
    # Sum left to right, as the web app does, so seeded games stay identical.
    total = 0.0
    for weight in weights:
        total += weight
    pick = rng() * total
    for (index, _), weight in zip(candidates, weights, strict=True):
        pick -= weight
        if pick <= 0:
            return Play(index)
    return Play(candidates[-1][0])


def evaluate(state: GameState) -> dict[Color, float]:
    """Win estimate for each colour, from the current area margin. Sums to 1."""
    margin = area_score(state.board, state.size, state.komi).margin
    black = 1 / (1 + math.exp(-margin / VALUE_SCALE))
    return {"black": black, "white": 1 - black}
