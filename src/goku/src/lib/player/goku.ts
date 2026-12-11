import { groupAt, isOver, neighbors, opponent, play } from '../game/rules';
import { areaScore } from '../game/scoring';
import type { Board, Color, GameState, Move } from '../game/types';
import type { Rng } from './rng';

/** Lower is greedier. At 1 the player still picks strong moves but games diverge. */
const TEMPERATURE = 1;
/** Goku passes when its best move scores below this. */
const PASS_THRESHOLD = -2;
/** Area margin (points) that maps to roughly a 73% win estimate. */
const VALUE_SCALE = 6;

type Candidate = { index: number; score: number };

/** A point every orthogonal neighbour of which is `color` (or the edge). Filling it wastes an eye. */
function isOwnEye(board: Board, size: number, index: number, color: Color): boolean {
  return neighbors(index, size).every((n) => board[n] === color);
}

/** Scores every legal, non-eye-filling move for `state.toPlay`. Higher is better. */
function scoreCandidates(state: GameState): Candidate[] {
  const { board, size, toPlay: color } = state;
  const enemy = opponent(color);
  const center = (size - 1) / 2;
  const candidates: Candidate[] = [];

  for (let index = 0; index < board.length; index++) {
    if (board[index] != null || isOwnEye(board, size, index, color)) continue;
    const result = play(state, index);
    if (!result.ok) continue;
    const after = result.state.board;

    let score = 8 * result.captured;

    const ownLiberties = groupAt(after, size, index).liberties.size;
    if (ownLiberties === 1) score -= 6;
    else score += 0.5 * Math.min(ownLiberties, 4);

    for (const n of neighbors(index, size)) {
      if (after[n] === enemy && groupAt(after, size, n).liberties.size === 1) {
        score += 2;
      } else if (board[n] === color && groupAt(board, size, n).liberties.size === 1) {
        // This neighbour was in atari before the move; the move rescued it.
        score += ownLiberties > 1 ? 5 : 0;
      }
    }

    const row = Math.floor(index / size);
    const col = index % size;
    const distance = Math.hypot(row - center, col - center) / Math.hypot(center, center);
    score += 0.6 * (1 - distance);
    const onEdge = row === 0 || col === 0 || row === size - 1 || col === size - 1;
    if (onEdge && state.moveNumber < 20) score -= 1.5;

    candidates.push({ index, score });
  }
  return candidates;
}

/** Samples a move from softmax(score / TEMPERATURE). Passes when nothing is worth playing. */
export function chooseMove(state: GameState, rng: Rng): Move {
  if (isOver(state)) return { kind: 'pass' };
  const candidates = scoreCandidates(state);
  if (candidates.length === 0) return { kind: 'pass' };
  const best = Math.max(...candidates.map((c) => c.score));
  if (best < PASS_THRESHOLD) return { kind: 'pass' };

  const weights = candidates.map((c) => Math.exp((c.score - best) / TEMPERATURE));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let pick = rng() * total;
  for (let i = 0; i < candidates.length; i++) {
    pick -= weights[i]!;
    if (pick <= 0) return { kind: 'play', index: candidates[i]!.index };
  }
  return { kind: 'play', index: candidates[candidates.length - 1]!.index };
}

/** Win estimate for each colour, from the current area margin. Sums to 1. */
export function evaluate(state: GameState): Record<Color, number> {
  const { margin } = areaScore(state.board, state.size, state.komi);
  const black = 1 / (1 + Math.exp(-margin / VALUE_SCALE));
  return { black, white: 1 - black };
}
