import { describe, expect, it } from 'vitest';
import { newGame } from '@/lib/game/rules';
import { areaScore } from '@/lib/game/scoring';
import { replay } from '../../helpers/replay';

describe('areaScore', () => {
  it('counts an empty board as neutral and gives White the komi', () => {
    const { size, board, komi } = newGame();
    const score = areaScore(board, size, komi);
    expect(score.neutral).toBe(81);
    expect(score.margin).toBe(-7);
  });

  it('counts territory walled off by one colour', () => {
    // Black walls off A1 and B1. White's stones keep the rest of the board neutral.
    const state = replay(['A2', 'E5', 'B2', 'E6', 'C1']);
    const score = areaScore(state.board, state.size, state.komi);
    expect(score.black.stones).toBe(3);
    expect(score.black.territory).toBe(2);
  });
});
