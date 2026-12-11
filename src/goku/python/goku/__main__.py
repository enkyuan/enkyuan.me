# ===================================================================
# ENGR 13000 Fall 26
#
# Problem Description: Goku teaches people to play Go. You play
#   against it on a 9x9 board, and when a move breaks a rule it says
#   which rule and lets you try again. It can also replay a game from
#   a file of moves, watch itself play, and run batches of seeded
#   self-play games ("rollouts") whose results are saved to a CSV
#   file. Goku rates each legal move that doesn't fill its own eye
#   (captures, liberties, atari, distance from the centre) and picks
#   one with a softmax. It passes when every move rates below -2.
#   Games are scored by area with komi 7, positional superko and no
#   suicide.
#
# Assignment Information
#   Assignment:     Project 4: Individual Project
#   Author:         Enkang Yuan, yuan409@purdue.edu
#   Section:        002
#   Team ID:        Team-16
#
#   Contributor:    Claude (Anthropic), an AI assistant. It wrote most
#                   of the code and the tests from my design and review.
#                   See the AI Attribution Statement in the report.
#   My contributor(s) helped me:
#     [ ] understand the assignment expectations without
#         telling me how they will approach it.
#     [ ] understand different ways to think about a solution
#         without helping me plan my solution.
#     [ ] think through the meaning of a specific error or
#         bug present in my code without looking at my code.
#   Note that if you helped somebody else with their code, you
#   have to list that person as a contributor here as well.
#
# Files (functions in separate files from this main program):
#   rules.py     new_game, play, pass_turn, apply_move, group_at, neighbors
#   scoring.py   area_score
#   player.py    score_candidates, choose_move, evaluate, is_own_eye
#   selfplay.py  self_play, rollouts, is_rollout_count
#   display.py   render_board, render_status, rollout_rows, render_table
#   coords.py    to_label, from_label
#   rng.py       seeded_rng
#   model.py     the data types (GameState, Play, Pass, Legal, Illegal)
#
# ACADEMIC INTEGRITY STATEMENT
# I have not used source code obtained from any other unauthorized
# source, either modified or unmodified.  Neither have I provided
# access to my code to another. The project I am submitting
# is my own original work.
# ===================================================================

"""Goku in the command window: `uv run goku <command>`, or `python -m goku <command>`.

goku watch [--seed N]                     Goku plays itself, one board per move.
goku play [--seed N]                      You are Black; type moves such as E5, or pass.
goku replay FILE                          Plays a file of moves and prints the result.
goku rollouts {4,16,64} [--seed N] [--out FILE.csv]
                                          Runs seeded self-play games and tabulates them.
"""

from __future__ import annotations

import argparse
import csv
import math
import sys
import time
from collections.abc import Iterable
from typing import TextIO

from .coords import from_label, looks_like_label, to_label
from .display import render_board, render_status, render_table, rollout_rows
from .model import PASS, GameState, Illegal, Move, Play
from .player import choose_move
from .rng import seeded_rng
from .rules import apply_move, is_over, new_game
from .selfplay import MAX_MOVES, ROLLOUT_COUNTS, is_rollout_count, rollouts

#: Longest pause `watch --delay` accepts, in seconds.
MAX_DELAY = 10

ILLEGAL = {
    "out-of-range": "That point is not on the board.",
    "occupied": "That point already has a stone.",
    "suicide": "That captures your own stones.",
    "superko": "That repeats a past position (ko).",
    "game-over": "The game is over.",
}


def parse_move(text: str, size: int) -> Move | None:
    """A typed move: a label such as E5, or "pass". None when it isn't one."""
    word = text.strip().lower()
    if word == "pass":
        return PASS
    index = from_label(word, size)
    return None if index is None else Play(index)


def describe(state: GameState, move: Move) -> str:
    """One line saying who moved and where, for example: Black played E5."""
    who = state.to_play.capitalize()
    if isinstance(move, Play):
        return f"{who} played {to_label(move.index, state.size)}."
    return f"{who} passed."


def show(state: GameState, out: TextIO) -> None:
    """Prints the board and its status lines to `out`."""
    print(render_board(state), file=out)
    print(render_status(state), file=out)
    print(file=out)


def watch(seed: int, delay: float, out: TextIO) -> GameState:
    """Goku against itself, printing every move."""
    rng = seeded_rng(seed)
    state = new_game()
    while not is_over(state) and state.move_number < MAX_MOVES:
        move = choose_move(state, rng)
        result = apply_move(state, move)
        if isinstance(result, Illegal):
            raise RuntimeError(f"Goku chose an illegal move: {result.reason}")
        print(describe(state, move), file=out)
        state = result.state
        show(state, out)
        if delay > 0:
            time.sleep(delay)
    print("Game over." if is_over(state) else f"Stopped at the {MAX_MOVES}-move limit.", file=out)
    return state


def play(seed: int, read: TextIO, out: TextIO) -> GameState:
    """You (Black) against Goku (White). Reads one move per line until the game ends."""
    rng = seeded_rng(seed)
    state = new_game()
    show(state, out)
    while not is_over(state):
        if state.to_play == "black":
            print("Your move (e.g. E5, pass, quit): ", end="", file=out, flush=True)
            line = read.readline()
            if not line or line.strip().lower() == "quit":
                print("\nStopped.", file=out)
                break
            move = parse_move(line, state.size)
            if move is None:
                if looks_like_label(line):
                    print(ILLEGAL["out-of-range"], file=out)
                else:
                    print(f"{line.strip()!r} is not a move. Type a point such as E5, or pass.", file=out)
                continue
        else:
            move = choose_move(state, rng)
        result = apply_move(state, move)
        if isinstance(result, Illegal):
            print(ILLEGAL[result.reason], file=out)
            continue
        print(describe(state, move), file=out)
        state = result.state
        show(state, out)
    return state


def replay(lines: Iterable[str], out: TextIO) -> GameState:
    """Plays moves from a file, one per line (blank lines and # comments are skipped)."""
    state = new_game()
    for number, raw in enumerate(lines, start=1):
        text = raw.split("#", 1)[0].strip()
        if not text:
            continue
        move = parse_move(text, state.size)
        if move is None:
            if looks_like_label(text):
                raise ValueError(f"Line {number}: {text} is illegal. {ILLEGAL['out-of-range']}")
            raise ValueError(f"Line {number}: {text!r} is not a move")
        result = apply_move(state, move)
        if isinstance(result, Illegal):
            raise ValueError(f"Line {number}: {text} is illegal. {ILLEGAL[result.reason]}")
        state = result.state
    show(state, out)
    return state


def run_rollouts(count: int, seed: int, csv_path: str | None, out: TextIO) -> None:
    """Plays `count` seeded self-play games, prints a table and summary, and writes a CSV if asked."""
    records = rollouts(count, seed)
    rows = rollout_rows(records)
    print(render_table(rows), file=out)
    black = sum(1 for r in records if r.winner == "black")
    white = sum(1 for r in records if r.winner == "white")
    drawn = count - black - white
    draws = f", {drawn} drawn" if drawn else ""
    print(f"\nBlack won {black} of {count} ({black / count:.0%}), White {white}{draws}.", file=out)
    if csv_path:
        with open(csv_path, "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerows(rows)
        print(f"Wrote {count} games to {csv_path}.", file=out)


def main(argv: list[str] | None = None) -> int:
    """Parses and checks the command line, runs the command, and returns the exit code (0, 1 or 2)."""
    parser = argparse.ArgumentParser(prog="goku", description="Goku, a 9x9 Go player.")
    commands = parser.add_subparsers(dest="command", required=True)
    w = commands.add_parser("watch", help="Goku plays itself, one board per move.")
    w.add_argument("--seed", type=int, default=int(time.time()))
    w.add_argument("--delay", type=float, default=0.0, help=f"Seconds between moves, 0 to {MAX_DELAY:g}.")
    p = commands.add_parser("play", help="You are Black against Goku.")
    p.add_argument("--seed", type=int, default=int(time.time()))
    r = commands.add_parser("replay", help="Play a file of moves and print the result.")
    r.add_argument("file")
    o = commands.add_parser("rollouts", help="Run seeded self-play games.")
    o.add_argument("count", type=int, help=f"One of {', '.join(map(str, ROLLOUT_COUNTS))}.")
    o.add_argument("--seed", type=int, default=1)
    o.add_argument("--out", help="Also write the table to this CSV file.")
    args = parser.parse_args(argv)
    if args.command == "watch" and not (math.isfinite(args.delay) and 0 <= args.delay <= MAX_DELAY):
        print(f"goku: the delay must be a number of seconds from 0 to {MAX_DELAY:g}", file=sys.stderr)
        return 2
    if args.command == "rollouts" and not is_rollout_count(args.count):
        print(
            f"goku: the rollout count must be one of {', '.join(map(str, ROLLOUT_COUNTS))}", file=sys.stderr
        )
        return 2

    try:
        if args.command == "watch":
            watch(args.seed, args.delay, sys.stdout)
        elif args.command == "play":
            play(args.seed, sys.stdin, sys.stdout)
        elif args.command == "replay":
            with open(args.file, encoding="utf-8") as f:
                replay(f, sys.stdout)
        else:
            run_rollouts(args.count, args.seed, args.out, sys.stdout)
    except (OSError, ValueError) as error:
        print(f"goku: {error}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
