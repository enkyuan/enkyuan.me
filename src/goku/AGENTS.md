# goku: invariants

Read this before you change code. Every rule here is checked by `bun run lint`, `bun run typecheck`, `bun run test` or code review.

The package manager is bun (`bun install`, `bun add`, `bun run <script>`). Don't add a `package-lock.json`, `yarn.lock` or `pnpm-lock.yaml`; `bun.lock` is the only JavaScript lockfile. The Python engine in `python/` is a uv project with its own `uv.lock` (see "Python engine").

## Layers

```
src/lib/game     rules of Go. Pure TypeScript, no React, no DOM, no randomness.
src/lib/player   the Goku player and self-play. Pure TypeScript. Randomness only through an injected `Rng`.
src/lib          also small framework-free helpers: `state-class.ts` (the StyleX class picker for Base UI)
                 and `board-icon.ts` (the board as an SVG string, for the favicon).
src/theme        StyleX tokens. Only `defineVars` / `defineConsts` exports.
src/components   presentational components. Props in, JSX out. No game rules, no timers.
                 Grouped by kind: `controls/` (Base UI wrappers), `data/` (meter, stats, table),
                 `text/` (title, heading, paragraph, link, morph); the board, reveal and logo at the top.
src/hooks        React state, timers and document effects (`use-game.ts`, `use-height.ts`, `use-favicon.ts`).
src/config       site constants (`site.ts`: external links).
src/app          the page and its sections: copy, layout, and the wiring between the layers above.
tests            Vitest tests, mirroring src/. Imports from src; src never imports from tests.
python           the same algorithm in Python (rules, scoring, player, self-play) with a command-line
                 program. See "Python engine" below.
```

1. Imports point down only: `app → components, hooks, config, lib, theme`; `hooks → lib`; `components → lib/game (types, coords), lib/state-class, theme`; `lib/player → lib/game`. `lib/game` imports nothing from the project but itself.
2. `game` and `player` never mutate a `GameState`. `play()` and `pass()` return a new state.
3. `play()` is the only place that decides whether a move is legal. UI code asks `play()` and shows its `IllegalReason`. It never re-checks legality itself.
4. Board indexes are row-major. Index 0 is the top-left point (A9 on 9×9). Every conversion to "F2"-style labels goes through `lib/game/coords.ts`, which skips the letter I.
5. Scoring is area scoring with komi 7, positional superko, and no suicide. A change to any of these changes `lib/game/rules.ts`, `lib/game/scoring.ts`, the rules table in `app/app.tsx`, and the tests together.
6. Anything random takes an `Rng`. A self-play game with the same seed always produces the same final board, and `tests/lib/player/self-play.test.ts` checks that.
7. Outside `lib/`, import across folders with the `@/` alias (`@/lib/game/rules`) and siblings with `./`. `lib/` uses relative imports only, so other bundles can import the engine without the alias: the enkyuan.me home page runs `lib/game` and `lib/player` in its Work icon. The alias is set in three places that must agree: `paths` in `tsconfig.json`, `resolve.alias` in `vite.config.ts`, and the StyleX plugin's `aliases` (StyleX resolves theme imports itself).

## Styling (StyleX)

The rules follow the StyleX LLM guides at `meta/stylex/packages/docs/static/llm`.

1. All styles come from `stylex.create` in the file that uses them, applied with `{...stylex.props(...)}`. Never put `className` or `style` on an element that spreads `stylex.props`.
2. Base UI parts that style by state (highlighted, selected, open) take `className={stateClass(state => [...])}` from `lib/state-class.ts`. Don't write class strings by hand.
3. Every colour is a var in `theme/colors.stylex.ts`, written as `oklch(L C H)` or `oklch(L C H / a)`. No other file contains a colour literal, with one exception: `lib/board-icon.ts` repeats the board's colours as literals, because an SVG favicon can't read CSS variables. `tests/lib/board-icon.test.ts` keeps the two equal.
4. Lengths, radii, font sizes and breakpoints come from `theme/tokens.stylex.ts`. Font sizes are in `rem`, so they follow the reader's browser text size; line heights are unitless. Plain numbers are allowed only for one-off pixel values such as border widths and control heights.
5. `.stylex.ts` files export only named `defineVars` / `defineConsts` values.
6. Pseudo-classes and media queries nest inside a property value with a `default` key. Never put them at the top level of a style.
7. Choose styles in JS (`cond && styles.x`) rather than with `:nth-child`, attribute selectors, `::before` or `::after`.
8. Runtime values (sizes, percentages) use dynamic styles: `styles.fill(pct)`.
9. `src/index.css` holds only the global reset and root font smoothing (`-webkit-font-smoothing`, `-moz-osx-font-smoothing`), which must reach portaled popups too. With Vite, the StyleX plugin appends its CSS to that asset, so there is no `@stylex` directive. In dev, `main.tsx` loads `virtual:stylex:runtime`.
10. Keep the StyleX plugin before `@vitejs/plugin-react` in `vite.config.ts`.
11. Every `calc()` is a flat sum, such as `calc(100dvh - a - b + c)`. Never nest parenthesised groups inside one: lightningcss, which the StyleX build runs, segfaults on them (the build exits with code 139).

## Colour (OKLCH)

| Token | Value | Use |
| --- | --- | --- |
| `canvas` | `oklch(1 0 0)` | page background, meter track |
| `surface` | `oklch(0.973 0 0)` | stat panel, quiet hover |
| `border` | `oklch(0.924 0 0)` | dividers, outlines |
| `ink` | `oklch(0.191 0 0)` | body text (18.4:1 on canvas) |
| `inkMuted` | `oklch(0.485 0 0)` | labels, status (6.4:1) |
| `inkFaint` | `oklch(0.556 0 0)` | timings, meter W/B (4.7:1) |
| `action` / `actionHover` | `oklch(0.191 0 0)` / `oklch(0.32 0 0)` | solid buttons |
| `actionInk` | `oklch(1 0 0)` | text on solid buttons and on the meter's black fill |
| `focusRing` | `oklch(0.191 0 0)` | every `:focus-visible` outline, board points included |
| `wood` / `woodEdge` / `woodHighlight` | `oklch(0.756 0.106 72.5)` / `oklch(0.688 0.109 72.5)` / `oklch(0.82 0.09 72.5)` | board fill, border and top inner highlight |
| `gridLine` | `oklch(0.344 0.053 72.5)` | lines and star points (5.3:1 on wood) |
| `stoneBlack` | `oklch(0.222 0 0)` | black stones, meter fill |
| `stoneWhite` / `stoneWhiteEdge` | `oklch(0.95 0.014 84.6)` / `oklch(0.45 0.019 84.6)` | white stones; the edge gives them 3.4:1 against the wood (WCAG 1.4.11), as the stone itself is only 1.9:1 |
| `shadow` | `oklch(0 0 0 / 0.08)` | popup shadow |
| `rise` / `fall` | `oklch(0.56 0.14 150)` / `oklch(0.56 0.19 27)` | brief flash on a score that went up or down (`Morph kind="score"`) |

1. Neutrals have chroma 0. The wood family shares hue 72.5. The stone family shares hue 84.6.
2. Text must meet WCAG AA (4.5:1) against the background it sits on. Fix failing contrast by changing L only.
3. A new colour is a new token, not a literal.

## Type

1. Inter (`@fontsource-variable/inter`, self-hosted) sets everything except the page title. `font.sans` carries the fallbacks.
2. The page title (`Title` in `components/text/title.tsx`) uses Zodiak Bold (`font.display`), loaded from Fontshare's CSS API in `index.html`. Fontshare serves Zodiak at 700 only; don't ask for other weights.
3. Changing numbers (stats, meter, status, select value, rollout progress, captions, tables) use `fontVariantNumeric: 'tabular-nums'`.
4. Headings use `textWrap: 'balance'`; body copy and table cells use `textWrap: 'pretty'`.
5. Status messages fit on one line in the narrowest status row (286px, at 568×320). Keep new copy under that, or shorten it.

## Layout

1. Everything from the title down to the primary action (`Play against Goku`) fits in one viewport, down to 320×568. Screens shorter than a 24px-point board allows (such as 568×320) scroll instead: WCAG 1.4.10 allows vertical scrolling, and 2.5.8 does not allow smaller points. The board's area is a size container, and the board is `min(free height - footer, free width - meter)`.
2. The board fills the column's width: there is never empty space beside it. The page column is as wide as the board the viewport's height allows (`COLUMN` in `app/app.tsx`), between `layout.columnMin` and `layout.columnMax`. The details below the hero share that column.
3. That width depends on the intro's height (title, paragraph, links). `useHeight` (`hooks/use-height.ts`) measures it and `main` publishes it as `--intro-height`; `layout.introHeight` is the fallback before the first measurement. Never estimate text height in CSS.
4. The hero is one viewport tall, or shorter when the board is limited by width, so it never ends in an empty band. `main` is an inline-size container, so the hero can read the page width as `cqw`.
5. Under the board, the footer is always 80px: the 24px status line on its own row, a 12px gap, then the 44px actions aligned to the board's trailing edge. The status line never shares a row with the buttons, so it is never cut short. The footer has `contain: inline-size`, so it never widens the column.
6. On short screens wider than 5:4 and at least 550px wide (`breakpoints.shortLandscape`), the text and the board sit side by side. The board is as tall as the screen allows, but never so wide that the intro gets narrower than `layout.introMin`, and never smaller than `layout.boardMin`; the hero is only as tall as that board. The intro's links wrap onto two rows when the intro is narrower than they need.
7. Under 600px tall (`breakpoints.short`), the hero's spacing (`hero.gap`, `hero.inset`, CSS vars in `tokens.stylex.ts`) tightens and the intro paragraph drops to `text.ui`.
8. Board points are never smaller than 24px (WCAG 2.5.8). Stacked, the board row is never shorter than a board as wide as the column, and the meter's gap is `space.xs`, so a 320px screen gets a 244px board. Side by side, the board is at least `layout.boardMin` (242px: 24px points inside its 1px border).
9. Components inside the column (stat grid, rollout grid) adapt with container queries on their own width, not viewport breakpoints. When two queries on one property can both match, make their ranges exclusive (`and (max-width: …)`): ESLint's key sorting reorders them, and order decides which wins.
10. Values in the stat grid never truncate. Each column is at least as wide as the longest value, and below 420px the grid becomes one row per stat.

## Motion

Values live in `motion` in `theme/tokens.stylex.ts`. Name the properties you transition (never `all`), and only transition `transform`, `scale`, `opacity`, `clip-path` or colours.

| What | How |
| --- | --- |
| Changing copy and numbers | `Morph` with a `kind` that says what the text is. The kind picks the torph plugins and duration (table below). This is the only way the app animates text. |
| Stone placed | `settle`: from opacity 0 and scale 1.06 to 1, 240ms `easeOut`. Never on first render (`useBoardChanges`). |
| Stone captured | Fades to 0 and scale 0.96 over 150ms; under reduced motion, the fade only. Exits are shorter than enters. |
| Win meter | `transform: scaleY()` from the bottom, 240ms `easeStandard`. Never animate `height`. The numbers are drawn twice, dark and white; the white copy's `clip-path` follows the fill with the same timing, so each digit is light exactly where it sits on black. |
| Buttons | Press scales to 0.96 over 150ms. Disabled buttons don't scale or change colour on hover. Hover colour applies only under `@media (hover: hover)`. |
| Select popup | Opacity plus scale 0.97 from `var(--transform-origin)`: 150ms in, 100ms out. The highlighted item gets a 2px inset `focusRing` outline (keyboard focus sits on the items); the selected one shows a trailing checkmark. |
| First page load, finished rollouts | `components/reveal.tsx`: rise 12px and un-blur 4px, 300ms, staggered 100ms. Only for infrequent moments. |
| Hover preview stone, select item highlight, status ellipsis | Instant. These happen too often to animate. |

Under reduced motion, travel, blur and scale drop out. Opacity fades remain, and torph swaps text without animating.

### Text morphs (`components/text/morph.tsx`)

Pick the kind by meaning, and the frequency follows: text that changes every move stays short and quiet, rare moments get more.

| Kind | Used for | torph plugins | ms |
| --- | --- | --- | --- |
| `message` | Move status, rollout progress | `numbers`, `words`, `mask` (changed words come up from behind the line) | 260 |
| `outcome` | Game result, rollout summary | `blur` (letters rise into focus) | 420 |
| `gauge` | Win meter, Value stat | `numbers` (digits slide the way the value went) | 240 |
| `counter` | Move number, think time | `odometer`, `words`, `mask` | 240 |
| `tally` | Stones, territory, neutral points | `countup`, `words` | 240 |
| `score` | Area lead | `trend` (`rise` / `fall` flash), `numbers`, `words`, `mask` | 300 |
| `event` | Captures | `stamp` | 300 |
| `board` | Passes | `flap` (departure board) | 300 |
| `choice` | Select value | `reveal` (each place turns over) | 240 |
| `label` | Button labels | `ripple` (from where the label changed) | 260 |
| `pageNext` / `pagePrev` | Rollout page range | `slot`, rolling up or down with the page turn | 220 |

Plugins that don't suit this interface stay unused: `glitch`, `neon`, `smoke`, `shatter`, `dissolve`, `squash`, `inflate`, `wave` and `scramble` are louder than a quiet board game needs; `typewriter` and `lookalike` are too slow for text that changes every move; `tokens`, `rows`, `caseless` and `redline` handle content the app doesn't have. A new kind is a new row here and in `PRESETS`.

## Components

1. Changing text renders through `Morph` with a `kind`, never torph directly, so each kind of change looks the same everywhere it appears.
2. Interactive primitives come from Base UI (`@base-ui/react/*`): `Button`, `Select`, `Meter`. Wrap each one once in `components/controls/` (`button.tsx`, `select.tsx`) or `components/data/meter.tsx`, importing Base UI's part as `Base*` (`Select as BaseSelect`) so the wrapper keeps the plain name. Pages never import Base UI directly.
3. The board is one Tab stop. Arrow keys move between intersections (roving `tabIndex`). Every point has an accessible name such as "E5, empty". While Goku thinks, the click layer stays mounted with `canPlay={false}`, so focus is not lost. Occupied points stay clickable, so `play()` can say why the move is illegal. A board without `onPlay` (watching, rollout thumbnails) is `role="img"` with its label as the name.
4. Live text (move status, rollout progress) uses `role="status"`. In watch mode the move status is `aria-live="off"`: it changes every 650ms and would talk over everything. Watch mode has a Pause/Resume button (WCAG 2.2.2), the secondary action before the primary one.
5. Rollouts show 12 games a page (`PAGE_SIZE`, which fills whole rows at 1–4 and 6 columns). The pager sits above the grid, a short last page keeps a full page's rows with hidden placeholders so the page never gets shorter under the pointer, and the pager buttons stay focusable when disabled (`focusableWhenDisabled`). Paging shows games at once; only games arriving during a run use `Reveal`.
6. Icons are inline SVG drawn like their SF Symbols counterpart (round caps and joins), in `currentColor`, with a stroke matched to the text beside them.
7. Brand marks come from SVGL (`svgl.app`) as a component in `components/` (`million-logo.tsx`), redrawn in `currentColor` so they take the link's colour and hover. `Link`'s `icon` prop places one before the label at cap height and drops the underline; the icon and label never wrap apart.
8. A button whose action changes with the game stays one mounted element whose label morphs (`Morph kind="label"`), so it keeps focus and its place. Secondary actions render before it.

## Files

1. Every file and folder name is lowercase kebab-case of at most two words, plus dot-separated suffixes: `go-board.tsx`, `colors.stylex.ts`, `self-play.test.ts`. Let the folder carry context instead of the file: `components/text/link.tsx`, not `components/text-link.tsx`. `scripts/check-names.mjs` enforces this as part of `bun run lint`.
2. The only exceptions are names other tools look up exactly: `AGENTS.md` and `CLAUDE.md` (case-sensitive lookups), `README.md` (repository hosts show it) and `public/CNAME` (GitHub Pages reads goku.enkyuan.me from it). Add another only for the same reason, in `CONVENTIONAL`.
3. One exported component per file, named after the file: `go-board.tsx` exports `GoBoard`. A private helper component may share the file. Hooks are `use-*.ts`.
4. Tests live in `tests/`, never in `src/`, in folders that mirror `src/`: `src/lib/game/rules.ts` is tested by `tests/lib/game/rules.test.ts`. One test file per module, named after it. Shared test code goes in `tests/helpers/`. `scripts/check-names.mjs` rejects a `*.test.ts` anywhere else.
5. Named exports only. The exception is config files that need a default export.

## Python engine

`python/goku` is the course submission's algorithm: `lib/game` and `lib/player` ported to Python (3.10+, no runtime dependencies), plus a command-line program (`uv run goku`). The web app stays TypeScript. Python tooling is Astral's: uv for the project, Python version and lockfile (`python/pyproject.toml`, `python/uv.lock`), Ruff for linting and formatting, ty for type checking. Don't add pip, venv, Black, isort, mypy or pyright config.

1. The two engines are one algorithm. `tests/parity.json` records seeded self-play games from the TypeScript engine (`bun run parity`); `python/tests/test_parity.py` must replay them move for move, and `tests/parity.test.ts` fails if the TypeScript drifts from the file. A change to the rules or the player lands in both languages, then `bun run parity`.
2. The RNG is mulberry32 in both, bit for bit. Sum softmax weights left to right with a plain loop, never Python's `sum()`, which compensates rounding and would change which move is picked.
3. Module names mirror the TypeScript: `rules.py`, `scoring.py`, `coords.py`, `rng.py`, `player.py` (`goku.ts`), `selfplay.py` (`self-play.ts`), `model.py` (`types.ts`, renamed so it never shadows the standard library's `types`). `display.py` and `__main__.py` are the program's output and entry point. Names under `python/` are snake_case; `scripts/check-names.mjs` checks them.
4. Moves and results are tagged unions (`Play | Pass`, `Legal | Illegal`); narrow them with `isinstance`, never with a nullable field, so ty can check every caller.
5. `bun run lint:python`, `bun run typecheck:python` and `bun run test:python` (`unittest`, through `uv run`) must pass. CI installs uv and runs all three in the `goku` job.

## ENGR 130 Project 4 mapping

The brief (Purdue ENGR 130, Project 4: Individual Project) asks for a Python or MATLAB program that meets the specs below. The Python engine (`python/goku`) is that program; paths below are relative to it. Keep each mapping true when you refactor.

| Spec | Where it is met |
| --- | --- |
| 1. Reads data from a file or user input | `__main__.py`: `play` reads moves typed at the keyboard, `replay` reads a file of moves, `main` reads command-line arguments |
| 2. Writes output (command window, plots, graphics or file) | `display.py`: the board, score and rollout table in the command window; `run_rollouts` writes a CSV file (`--out`) |
| 3. Main program calls ≥3 user-defined functions, ≥1 in another file | `main` calls `watch`, `play`, `replay`, `run_rollouts`, and `is_rollout_count` from `selfplay.py` |
| 4a. `for` loop | `area_score`, `score_candidates`, `render_board`, `replay` |
| 4b. `while` loop | `group_at` and `area_score` flood fills, `self_play`, `play` (the input loop) |
| 4c. List, array, vector or matrix | `Board` (a row-major tuple of 81 points), the candidate list in `score_candidates` |
| 4d. `if` with `else` / `elif` | `play` in `rules.py`, `parse_move`, `main`, `render_board` |
| 5. Nested structures | `area_score`: `if` inside `for` inside `while` inside `for`. `group_at`: `if`/`elif` inside `for` inside `while`. `render_board`: `for` inside `for` |
| 6. ≥2 error checks on input, output or intermediate data | `play` rejects `out-of-range`, `occupied`, `suicide`, `superko`, `game-over`; `new_game` checks the size; `is_rollout_count` checks the count; `parse_move` / `from_label` reject bad input; `replay` names the bad line; file errors are reported, not raised |
| 7. ≥85 lines of code (Python) | About 560 lines of code in `python/goku`, not counting tests |

The web app (TypeScript) runs the same algorithm in the browser; `tests/parity.json` shows both play identical games.

## Favicon

1. The favicon is the board. `lib/board-icon.ts` draws it as SVG, the same drawing as the enkyuan.me Work icon: lines 2 apart, inset 2, grid corners 1, wood corners 3.
2. `hooks/use-favicon.ts` shows the game in progress on every move, in every browser. Pausing the game pauses it. It rasterises the SVG to a 64px PNG (Safari ignores SVG favicons) and replaces the icon links with one new `<link>` (Safari only re-reads a favicon when a link is inserted, not when an `href` changes). Keep both steps: dropping either one freezes the icon in Safari.
3. The PNGs and `board.svg` in `public/favicon` are a fixed position, shown before the page runs and on home screens. `bun run icons` (`scripts/make-icons.mjs`) regenerates them; run it after changing the drawing or the board's colours.

## Dev tools

1. Agentation (`agentation`, a devDependency) renders its annotation toolbar in dev only, lazily imported from `main.tsx` behind `import.meta.env.DEV`. It must never reach a production bundle. After a build, `grep -l agentation dist/assets/*.js` finds nothing.

## Before you finish a change

```
bun run lint && bun run typecheck && bun run test && bun run build
```
