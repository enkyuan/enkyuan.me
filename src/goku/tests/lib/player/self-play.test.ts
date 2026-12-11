import { describe, expect, it } from 'vitest';
import { isRolloutCount, selfPlay } from '@/lib/player/self-play';

describe('selfPlay', () => {
  it('finishes a legal game and is reproducible from its seed', () => {
    const a = selfPlay(42);
    const b = selfPlay(42);
    expect(a.final.moveNumber).toBeGreaterThan(10);
    expect(a.final.board).toEqual(b.final.board);
    expect(a.winner).toBe(b.winner);
  });

  it('only accepts the offered rollout counts', () => {
    expect(isRolloutCount(16)).toBe(true);
    expect(isRolloutCount(15)).toBe(false);
    expect(isRolloutCount('16')).toBe(false);
  });
});
