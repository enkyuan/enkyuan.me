"""The rules of Go: captures, no suicide, positional superko, and two passes to end."""

from __future__ import annotations

from dataclasses import replace

from .model import Board, Color, GameState, Illegal, Legal, Move, Pass, PlayResult, Point

DEFAULT_SIZE = 9
DEFAULT_KOMI = 7


def opponent(color: Color) -> Color:
    """The other colour."""
    return "white" if color == "black" else "black"


def board_key(board: Board) -> str:
    """The board as text, one character per point, for the superko history."""
    return "".join("x" if p == "black" else "o" if p == "white" else "." for p in board)


def new_game(size: int = DEFAULT_SIZE, komi: float = DEFAULT_KOMI) -> GameState:
    """An empty board with Black to play. Raises ValueError for a size outside 5 to 19."""
    if not isinstance(size, int) or isinstance(size, bool) or size < 5 or size > 19:
        raise ValueError(f"Board size must be an integer from 5 to 19, got {size!r}")
    board: Board = (None,) * (size * size)
    return GameState(
        size=size,
        komi=komi,
        board=board,
        to_play="black",
        captures=(0, 0),
        seen=frozenset([board_key(board)]),
        move_number=0,
        passes_total=0,
        passes_consecutive=0,
    )


def is_over(state: GameState) -> bool:
    """True once both players have passed in a row."""
    return state.passes_consecutive >= 2


def neighbors(index: int, size: int) -> list[int]:
    """The orthogonal neighbours of `index`, in the order up, down, left, right."""
    row, col = divmod(index, size)
    out = []
    if row > 0:
        out.append(index - size)
    if row < size - 1:
        out.append(index + size)
    if col > 0:
        out.append(index - 1)
    if col < size - 1:
        out.append(index + 1)
    return out


def group_at(board: Board, size: int, index: int) -> tuple[set[int], set[int]]:
    """The connected group containing `index`, and that group's liberties."""
    color = board[index]
    stones: set[int] = set()
    liberties: set[int] = set()
    if color is None:
        return stones, liberties

    stack = [index]
    while stack:
        current = stack.pop()
        if current in stones:
            continue
        stones.add(current)
        for n in neighbors(current, size):
            p = board[n]
            if p is None:
                liberties.add(n)
            elif p == color and n not in stones:
                stack.append(n)
    return stones, liberties


def play(state: GameState, index: int) -> PlayResult:
    """Places a stone for `state.to_play`. The only place that decides whether a move is legal."""
    if is_over(state):
        return Illegal("game-over")
    if not isinstance(index, int) or isinstance(index, bool) or index < 0 or index >= len(state.board):
        return Illegal("out-of-range")
    if state.board[index] is not None:
        return Illegal("occupied")

    color = state.to_play
    enemy = opponent(color)
    board: list[Point] = list(state.board)
    board[index] = color

    captured = 0
    for n in neighbors(index, state.size):
        if board[n] != enemy:
            continue
        stones, liberties = group_at(tuple(board), state.size, n)
        if not liberties:
            for stone in stones:
                board[stone] = None
            captured += len(stones)

    final: Board = tuple(board)
    if not group_at(final, state.size, index)[1]:
        return Illegal("suicide")

    key = board_key(final)
    if key in state.seen:
        return Illegal("superko")

    black, white = state.captures
    captures = (black + captured, white) if color == "black" else (black, white + captured)
    return Legal(
        captured=captured,
        state=replace(
            state,
            board=final,
            to_play=enemy,
            captures=captures,
            seen=state.seen | {key},
            move_number=state.move_number + 1,
            passes_consecutive=0,
        ),
    )


def pass_turn(state: GameState) -> GameState:
    """The state after the player to move passes. A finished game is returned unchanged."""
    if is_over(state):
        return state
    return replace(
        state,
        to_play=opponent(state.to_play),
        move_number=state.move_number + 1,
        passes_total=state.passes_total + 1,
        passes_consecutive=state.passes_consecutive + 1,
    )


def apply_move(state: GameState, move: Move) -> PlayResult:
    """Plays a stone or a pass. Stones go through play(), which decides legality."""
    if isinstance(move, Pass):
        if is_over(state):
            return Illegal("game-over")
        return Legal(pass_turn(state))
    return play(state, move.index)
