import { applyMove, isOver, newGame } from '../game/rules';
import { areaScore } from '../game/scoring';
import type { Color, GameState } from '../game/types';
import { chooseMove } from './goku';
import { seededRng } from './rng';

/** Rollout sizes the UI offers. Anything else is rejected. */
export const ROLLOUT_COUNTS = [4, 16, 64] as const;
export type RolloutCount = (typeof ROLLOUT_COUNTS)[number];

/** Hard stop so a game that never reaches two passes still ends. */
const MAX_MOVES = 200;

/** `draw` when the area margin is exactly 0 (jigo), which integer komi allows. */
export type GameRecord = { seed: number; final: GameState; winner: Color | 'draw'; margin: number };

export function isRolloutCount(value: unknown): value is RolloutCount {
  return ROLLOUT_COUNTS.includes(value as RolloutCount);
}

/** Plays Goku against itself until two passes or MAX_MOVES. Same seed → same game. */
export function selfPlay(seed: number): GameRecord {
  const rng = seededRng(seed);
  let state = newGame();
  while (!isOver(state) && state.moveNumber < MAX_MOVES) {
    const result = applyMove(state, chooseMove(state, rng));
    if (!result.ok) throw new Error(`Goku chose an illegal move (${result.reason}) at move ${state.moveNumber}`);
    state = result.state;
  }
  const { margin } = areaScore(state.board, state.size, state.komi);
  const winner = margin > 0 ? 'black' : margin < 0 ? 'white' : 'draw';
  return { seed, final: state, winner, margin };
}
