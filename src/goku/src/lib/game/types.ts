export type Color = 'black' | 'white';

/** One intersection. `null` is empty. */
export type Point = Color | null;

/** Row-major, `size * size` long. Index 0 is the top-left intersection (A9 on 9x9). */
export type Board = readonly Point[];

export type Move = { kind: 'play'; index: number } | { kind: 'pass' };

export type GameState = {
  readonly size: number;
  readonly komi: number;
  readonly board: Board;
  readonly toPlay: Color;
  /** Stones each colour has captured (prisoners it holds). */
  readonly captures: Readonly<Record<Color, number>>;
  /** Every whole-board position seen so far, for positional superko. */
  readonly seen: ReadonlySet<string>;
  readonly moveNumber: number;
  readonly passes: { readonly total: number; readonly consecutive: number };
  readonly lastMove: { readonly color: Color; readonly move: Move } | null;
};

export type IllegalReason = 'out-of-range' | 'occupied' | 'suicide' | 'superko' | 'game-over';

export type PlayResult =
  | { ok: true; state: GameState; captured: number }
  | { ok: false; reason: IllegalReason };
