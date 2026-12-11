import type { Board, Color, GameState, Move, PlayResult, Point } from './types';

const DEFAULT_SIZE = 9;
const DEFAULT_KOMI = 7;

export const opponent = (color: Color): Color => (color === 'black' ? 'white' : 'black');

const boardKey = (board: Board): string =>
  board.map((p) => (p === 'black' ? 'x' : p === 'white' ? 'o' : '.')).join('');

export function newGame(size = DEFAULT_SIZE, komi = DEFAULT_KOMI): GameState {
  if (!Number.isInteger(size) || size < 5 || size > 19) {
    throw new RangeError(`Board size must be an integer from 5 to 19, got ${size}`);
  }
  const board: Point[] = new Array<Point>(size * size).fill(null);
  return {
    size,
    komi,
    board,
    toPlay: 'black',
    captures: { black: 0, white: 0 },
    seen: new Set([boardKey(board)]),
    moveNumber: 0,
    passes: { total: 0, consecutive: 0 },
    lastMove: null,
  };
}

export const isOver = (state: GameState): boolean => state.passes.consecutive >= 2;

export function neighbors(index: number, size: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const out: number[] = [];
  if (row > 0) out.push(index - size);
  if (row < size - 1) out.push(index + size);
  if (col > 0) out.push(index - 1);
  if (col < size - 1) out.push(index + 1);
  return out;
}

/** The connected group containing `index` and that group's liberties. */
export function groupAt(board: Board, size: number, index: number) {
  const color = board[index];
  const stones = new Set<number>();
  const liberties = new Set<number>();
  if (color == null) return { stones, liberties };

  const stack = [index];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (stones.has(current)) continue;
    stones.add(current);
    for (const n of neighbors(current, size)) {
      const p = board[n];
      if (p == null) liberties.add(n);
      else if (p === color && !stones.has(n)) stack.push(n);
    }
  }
  return { stones, liberties };
}

/** Places a stone for `state.toPlay`. Never mutates `state`. */
export function play(state: GameState, index: number): PlayResult {
  if (isOver(state)) return { ok: false, reason: 'game-over' };
  if (!Number.isInteger(index) || index < 0 || index >= state.board.length) {
    return { ok: false, reason: 'out-of-range' };
  }
  if (state.board[index] != null) return { ok: false, reason: 'occupied' };

  const color = state.toPlay;
  const enemy = opponent(color);
  const board = state.board.slice();
  board[index] = color;

  let captured = 0;
  for (const n of neighbors(index, state.size)) {
    if (board[n] !== enemy) continue;
    const group = groupAt(board, state.size, n);
    if (group.liberties.size === 0) {
      for (const stone of group.stones) board[stone] = null;
      captured += group.stones.size;
    }
  }

  if (groupAt(board, state.size, index).liberties.size === 0) {
    return { ok: false, reason: 'suicide' };
  }

  const key = boardKey(board);
  if (state.seen.has(key)) return { ok: false, reason: 'superko' };

  return {
    ok: true,
    captured,
    state: {
      ...state,
      board,
      toPlay: enemy,
      captures: { ...state.captures, [color]: state.captures[color] + captured },
      seen: new Set(state.seen).add(key),
      moveNumber: state.moveNumber + 1,
      passes: { total: state.passes.total, consecutive: 0 },
      lastMove: { color, move: { kind: 'play', index } },
    },
  };
}

export function pass(state: GameState): GameState {
  if (isOver(state)) return state;
  return {
    ...state,
    toPlay: opponent(state.toPlay),
    moveNumber: state.moveNumber + 1,
    passes: { total: state.passes.total + 1, consecutive: state.passes.consecutive + 1 },
    lastMove: { color: state.toPlay, move: { kind: 'pass' } },
  };
}

export function applyMove(state: GameState, move: Move): PlayResult {
  if (move.kind === 'pass') {
    return isOver(state) ? { ok: false, reason: 'game-over' } : { ok: true, state: pass(state), captured: 0 };
  }
  return play(state, move.index);
}
