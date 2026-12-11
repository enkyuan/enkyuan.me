# Goku in Python

A 9×9 Go player: the rules of Go, area scoring, and the Goku player, written in Python 3.10+ with no runtime dependencies. The project is managed with [uv](https://docs.astral.sh/uv/), linted and formatted with [Ruff](https://docs.astral.sh/ruff/) and type-checked with [ty](https://docs.astral.sh/ty/). This is the algorithm behind [goku.enkyuan.me](https://goku.enkyuan.me), whose web interface runs the same algorithm in TypeScript.

## Run

From this folder (uv installs the right Python and the tools on first run):

```
uv run goku watch --seed 42                # Goku plays itself, printing each move
uv run goku play                           # you are Black: type a point such as E5, pass, or quit
uv run goku replay moves.txt               # plays a file of moves, one per line, and prints the result
uv run goku rollouts 16 --out games.csv    # 4, 16 or 64 seeded games, tabulated and saved

uv run ruff check && uv run ruff format --check   # lint and formatting
uv run ty check                                   # types
uv run python -m unittest discover -s tests       # tests
```

## How Goku chooses a move

1. List every legal move that doesn't fill Goku's own eye. `rules.play` decides legality: no suicide, no repeated position (positional superko).
2. Score each one. A capture is worth 8 per stone; a move that leaves its own group with one liberty loses 6. Each liberty up to 4 adds 0.5, putting an enemy group in atari adds 2, and rescuing a friendly group from atari adds 5. Moves near the centre score up to 0.6, and edge moves in the first 20 moves lose 1.5.
3. Pass if the best score is below −2. Otherwise pick a move at random, weighted by `exp(score − best)` (a softmax), so strong moves are likely but games still differ.
4. The random numbers come from a seeded generator (mulberry32), so a seed always replays the same game.

The game ends after two passes in a row and is scored by area: stones plus empty regions surrounded by one colour, with 7 points of komi for White.

## Files

| File | What it does |
| --- | --- |
| `goku/__main__.py` | The main program: reads commands, moves and files; prints and saves results |
| `goku/rules.py` | New games, legal moves, captures, passes |
| `goku/scoring.py` | Area scoring |
| `goku/player.py` | Move scoring, sampling, win estimate |
| `goku/selfplay.py` | Goku against itself, and batches of seeded games |
| `goku/display.py` | The board, score and tables as text |
| `goku/coords.py` | Board labels such as E5 |
| `goku/rng.py` | The seeded random number generator |
| `goku/model.py` | The game's data types |
| `tests/` | unittest tests, including `test_parity.py`, which checks that this engine plays the same seeded games as the TypeScript |
