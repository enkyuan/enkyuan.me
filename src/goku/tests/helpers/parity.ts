import { toLabel } from '../../src/lib/game/coords';
import { applyMove, isOver, newGame } from '../../src/lib/game/rules';
import { areaScore } from '../../src/lib/game/scoring';
import { chooseMove } from '../../src/lib/player/goku';
import { seededRng } from '../../src/lib/player/rng';

/** Seeds shared with the Python engine's parity test. */
export const PARITY_SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 42, 2024, 99999, 4294967295];
const MAX_MOVES = 200;

export type ParityGame = { seed: number; moves: string[]; board: string; margin: number };

/** Each seed's self-play game as move labels ("E5", "pass"), final board and area margin. */
export function recordGames(): ParityGame[] {
  return PARITY_SEEDS.map((seed) => {
    const rng = seededRng(seed);
    let state = newGame();
    const moves: string[] = [];
    while (!isOver(state) && state.moveNumber < MAX_MOVES) {
      const move = chooseMove(state, rng);
      const result = applyMove(state, move);
      if (!result.ok) throw new Error(`Seed ${seed}: illegal move (${result.reason})`);
      moves.push(move.kind === 'pass' ? 'pass' : toLabel(move.index, state.size));
      state = result.state;
    }
    const board = state.board.map((p) => (p === 'black' ? 'x' : p === 'white' ? 'o' : '.')).join('');
    return { seed, moves, board, margin: areaScore(state.board, state.size, state.komi).margin };
  });
}
