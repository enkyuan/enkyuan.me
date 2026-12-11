import { fromLabel } from '@/lib/game/coords';
import { newGame, pass, play } from '@/lib/game/rules';
import type { GameState } from '@/lib/game/types';

/** Plays labelled moves in order; `pass` passes. Throws on any illegal move, failing the test. */
export function replay(moves: string[], size = 9): GameState {
  let state = newGame(size);
  for (const label of moves) {
    if (label === 'pass') {
      state = pass(state);
      continue;
    }
    const result = play(state, at(label, size));
    if (!result.ok) throw new Error(`${label} rejected: ${result.reason}`);
    state = result.state;
  }
  return state;
}

/** The index of a label such as "E5". Throws if the label is not on the board. */
export function at(label: string, size = 9): number {
  const index = fromLabel(label, size);
  if (index == null) throw new Error(`${label} is not on a ${size}×${size} board`);
  return index;
}
