import { describe, expect, it } from 'vitest';
import { play } from '@/lib/game/rules';
import { at, replay } from '../../helpers/replay';

describe('play', () => {
  it('rejects occupied points and out-of-range indexes', () => {
    const state = replay(['E5']);
    expect(play(state, at('E5'))).toEqual({ ok: false, reason: 'occupied' });
    expect(play(state, 81)).toEqual({ ok: false, reason: 'out-of-range' });
  });

  it('captures a stone with no liberties', () => {
    const state = replay(['A2', 'A1', 'B1']);
    expect(state.board[at('A1')]).toBeNull();
    expect(state.captures.black).toBe(1);
  });

  it('rejects suicide', () => {
    const state = replay(['A2', 'E5', 'B1']);
    expect(play(state, at('A1'))).toEqual({ ok: false, reason: 'suicide' });
  });

  it('rejects an immediate ko recapture', () => {
    // Black D5 E4 E6 and White F4 F6 G5 frame a ko. White E5 sits in it, Black F5 takes it,
    // and White retaking at E5 would recreate the position before F5.
    const state = replay(['D5', 'F4', 'E4', 'G5', 'E6', 'F6', 'J9', 'E5', 'F5']);
    expect(play(state, at('E5'))).toEqual({ ok: false, reason: 'superko' });
  });

  it('ends after two consecutive passes', () => {
    const state = replay(['pass', 'pass']);
    expect(play(state, 0)).toEqual({ ok: false, reason: 'game-over' });
  });
});
