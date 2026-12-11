# Demo run sheet

A five-minute demonstration for ENGR 130 Project 4. Run every command from the `python` folder. The demonstration is stopped at exactly five minutes.

## Before you start

1. Open a terminal in `src/goku/python` and run `uv sync` once, so the first command doesn't pause to install.
2. Make the terminal text large enough for the room. Clear the screen.
3. Have the slides open in another window. Slide 5 is the system diagram.

## 0:00 Problem (40 s)

- Go's rules are short but easy to apply wrongly: captures, suicide, repeated positions (ko) and counting the score.
- Goku plays Go against you on a 9×9 board, says why a move is illegal, checks and scores a game from a file, and runs self-play experiments to a CSV file.
- It's for beginners learning the rules, and for studying how games turn out (for example, does Black's first move outweigh White's 7-point komi?).

## 0:40 Architecture (50 s)

Show the diagram and walk it from top to bottom:

- Input (keyboard, move file, command line) goes into `__main__.py`, which checks it and runs one of four commands.
- The commands use self-play, the player (Goku) and display, which all rest on the engine (rules, scoring, rng, coords).
- `play()` in `rules.py` is the only place that decides whether a move is legal. It never changes a game state; it returns a new one.

## 1:30 Code (90 s)

- `group_at`: a flood fill (`while` loop and a stack) that finds a group and its liberties. A group with no liberties is captured.
- `play`: places the stone, removes enemy groups left with no liberties, then rejects suicide and any board seen before (positional superko, a set of earlier boards).
- `area_score`: counts stones, then flood-fills each empty region; a region touching only one colour is its territory. Margin = Black − White − 7.
- `choose_move`: scores each legal move that doesn't fill its own eye (captures +8, own atari −6, liberties, saving or attacking groups, centre). If every move scores below −2, Goku passes. Otherwise it samples one by softmax, so strong moves are likely but games vary. A seeded random generator makes every game repeatable.

## 3:00 Live demo (100 s)

Run these in order. Each line says what to point out.

| Command | Shows | Expected output |
| --- | --- | --- |
| `uv run goku replay demo/full_game.txt` | Normal use: a whole game is checked and scored | Ends `Move 120, Game over` and `White wins by 56` |
| `uv run goku replay demo/capture.txt` | Captures are found and counted | E5 is empty, `Captured: B 1 · W 0` |
| `uv run goku replay demo/ko.txt` | Edge case: a repeated position is illegal | `Line 12: E5 is illegal. That repeats a past position (ko).` |
| `uv run goku rollouts 4 --seed 42 --out games.csv` | Normal use: a batch of games to a file | Table of seeds 42–45, `Black won 2 of 4 (50%), White 2.`, then open `games.csv` |
| `uv run goku rollouts 5` | Error handling: bad argument | `the rollout count must be one of 4, 16, 64` |
| `uv run goku play --seed 3`, then type `Z9`, `E5`, `quit` | Error handling: bad typed move | `'Z9' is not a move. Type a point such as E5, or pass.`, then `Black played E5.` and `White played B3.` |

If time is short, drop `capture.txt` first, then `full-game.txt`.

Spare cases, if asked:

| Command | Expected output |
| --- | --- |
| `uv run goku replay demo/suicide.txt` | `Line 6: A9 is illegal. That captures your own stones.` |
| `uv run goku replay demo/occupied.txt` | `Line 3: E5 is illegal. That point already has a stone.` |
| `uv run goku replay demo/bad_move.txt` | `Line 3: 'hello' is not a move` |
| `uv run goku replay demo/off_board.txt` | `Line 3: K5 is illegal. That point is not on the board.` |
| `uv run goku replay demo/two_passes.txt` | `White wins by 7`: two passes end the game, and komi decides an empty board |
| `uv run goku watch --delay 99` | `the delay must be a number of seconds from 0 to 10` |
| `uv run goku replay demo/missing.txt` | `No such file or directory` |
| `uv run goku watch --seed 7`, run twice | The same game both times: the seed makes games repeatable |

Line numbers in replay errors count every line of the file, comments included.

## 4:40 Close (20 s)

- 27 automated tests pass, including a check that this Python version and the TypeScript web version play identical games from 12 seeds.
- Limits: Goku looks only one move ahead, and scoring doesn't remove dead stones. Next steps would be choosing moves by Monte Carlo rollouts and detecting dead stones.

## Likely questions

- **How is ko detected?** Every board after a move is stored as a string in a set inside the game state. `play()` rejects a move whose board is already in the set.
- **Why not always play the best move?** Rollouts need games to differ. Softmax keeps strong moves most likely while still varying.
- **Why does a seed repeat a game?** All randomness comes from one mulberry32 generator made from the seed; nothing else is random.
- **Why area scoring?** It needs no agreement about dead stones, so the computer can score any finished game.
- **How did you test it?** Hand-run cases with expected results (the tables above) and 27 unit tests, including parity with the web version.
- **How did you use AI?** Be ready to explain this in your own words, and to walk through `play`, `group_at`, `area_score` and `choose_move` without notes.
