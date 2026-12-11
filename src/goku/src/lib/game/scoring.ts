import { neighbors } from './rules';
import type { Board, Color } from './types';

export type AreaScore = {
  black: { stones: number; territory: number };
  white: { stones: number; territory: number };
  /** Empty points that touch both colours, or no stones at all. */
  neutral: number;
  /** Black area minus White area minus komi. Positive means Black leads. */
  margin: number;
};

/**
 * Area (Chinese-style) scoring: stones on the board plus empty regions bordered
 * by a single colour. Dead stones are not removed, so mid-game numbers are an estimate.
 */
export function areaScore(board: Board, size: number, komi: number): AreaScore {
  const score: AreaScore = {
    black: { stones: 0, territory: 0 },
    white: { stones: 0, territory: 0 },
    neutral: 0,
    margin: 0,
  };
  const visited = new Set<number>();

  for (let i = 0; i < board.length; i++) {
    const point = board[i];
    if (point != null) {
      score[point].stones++;
      continue;
    }
    if (visited.has(i)) continue;

    const region: number[] = [];
    const borders = new Set<Color>();
    const stack = [i];
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (visited.has(current)) continue;
      visited.add(current);
      region.push(current);
      for (const n of neighbors(current, size)) {
        const p = board[n];
        if (p == null) {
          if (!visited.has(n)) stack.push(n);
        } else {
          borders.add(p);
        }
      }
    }

    const [owner] = borders;
    if (borders.size === 1 && owner) score[owner].territory += region.length;
    else score.neutral += region.length;
  }

  const blackArea = score.black.stones + score.black.territory;
  const whiteArea = score.white.stones + score.white.territory;
  score.margin = blackArea - whiteArea - komi;
  return score;
}
