import { describe, expect, it } from 'vitest';
import { fromLabel, toLabel } from '@/lib/game/coords';

describe('coords', () => {
  it('round-trips and skips I', () => {
    expect(toLabel(0, 9)).toBe('A9');
    expect(toLabel(80, 9)).toBe('J1');
    expect(fromLabel('F2', 9)).toBe(7 * 9 + 5);
    expect(fromLabel('I5', 9)).toBeNull();
    expect(fromLabel('K1', 9)).toBeNull();
  });
});
