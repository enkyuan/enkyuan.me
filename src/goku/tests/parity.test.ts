import { describe, expect, it } from 'vitest';
import recorded from './parity.json';
import { recordGames } from './helpers/parity';

describe('parity fixture', () => {
  it('matches the games this engine plays now (regenerate with `bun run parity`)', () => {
    expect(recordGames()).toEqual(recorded);
  });
});
