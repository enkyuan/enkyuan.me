import { describe, expect, it } from 'vitest';
import colorsSource from '../../src/theme/colors.stylex.ts?raw';
import { boardIcon, ICON_COLORS } from '@/lib/board-icon';
import { newGame } from '@/lib/game/rules';
import type { Point } from '@/lib/game/types';

describe('boardIcon', () => {
  it('uses the same colours as the theme', () => {
    for (const [name, value] of Object.entries(ICON_COLORS)) {
      expect(colorsSource).toContain(`${name}: '${value}'`);
    }
  });

  it('draws the grid, the five star points and one circle per stone', () => {
    const board: Point[] = [...newGame().board];
    board[0] = 'black';
    board[80] = 'white';
    const svg = boardIcon(board, 9);
    expect(svg.match(/<circle/g)).toHaveLength(5 + 2);
    expect(svg).toContain('<rect x="2" y="2" width="16" height="16" rx="1"/>');
    expect(svg).toContain(`fill="${ICON_COLORS.stoneWhite}" stroke="${ICON_COLORS.stoneWhiteEdge}"`);
  });

  it('nests the corners when rounded and fills the square for home-screen icons', () => {
    const empty = newGame().board;
    expect(boardIcon(empty, 9)).toContain(`<rect width="20" height="20" rx="3" fill="${ICON_COLORS.wood}"/>`);
    expect(boardIcon(empty, 9, 'square')).toContain(`<rect width="20" height="20" fill="${ICON_COLORS.wood}"/>`);
  });
});
