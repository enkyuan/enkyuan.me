import type { Board } from './game/types';

/**
 * Goku's colours for the board icon. An SVG favicon is a standalone image that can't read the
 * page's CSS variables, so these are literal; `tests/lib/board-icon.test.ts` keeps them equal to
 * `theme/colors.stylex.ts`.
 */
export const ICON_COLORS = {
  wood: 'oklch(0.756 0.106 72.5)',
  gridLine: 'oklch(0.344 0.053 72.5)',
  stoneBlack: 'oklch(0.222 0 0)',
  stoneWhite: 'oklch(0.95 0.014 84.6)',
  stoneWhiteEdge: 'oklch(0.45 0.019 84.6)',
} as const;

export type IconColors = Record<keyof typeof ICON_COLORS, string>;

/**
 * `rounded`: the browser-tab favicon, with transparent corners. `square`: full-bleed wood for
 * home-screen icons, which the platform masks to its own shape.
 */
export type IconShape = 'rounded' | 'square';

// One SVG unit is one pixel of the 20px Work icon on enkyuan.me, which draws the same board:
// lines 2 apart, inset 2 from the edge; grid corners 1, wood corners 1 + 2, so they nest.
const CELL = 2;
const MARGIN = 2;
const GRID_RADIUS = 1;
const LINE = 0.5;
const STONE_RADIUS = 0.9;
const STAR_RADIUS = 0.45;
const STARS_9 = [20, 24, 40, 56, 60];

/** The board as an SVG document: wood, grid, star points and stones. */
export function boardIcon(board: Board, size: number, shape: IconShape = 'rounded', colors: IconColors = ICON_COLORS): string {
  const gridSpan = (size - 1) * CELL;
  const span = gridSpan + 2 * MARGIN;
  const x = (i: number) => MARGIN + (i % size) * CELL;
  const y = (i: number) => MARGIN + Math.floor(i / size) * CELL;
  const circle = (i: number, r: number, attrs: string) => `<circle cx="${x(i)}" cy="${y(i)}" r="${r}" ${attrs}/>`;

  const inner = Array.from({ length: size - 2 }, (_, i) => {
    const p = MARGIN + (i + 1) * CELL;
    return `M${MARGIN} ${p}H${MARGIN + gridSpan}M${p} ${MARGIN}V${MARGIN + gridSpan}`;
  }).join('');
  const stones = board.flatMap((point, i) => {
    if (point === 'black') return [circle(i, STONE_RADIUS, `fill="${colors.stoneBlack}"`)];
    if (point === 'white') {
      return [circle(i, STONE_RADIUS, `fill="${colors.stoneWhite}" stroke="${colors.stoneWhiteEdge}" stroke-width="0.3"`)];
    }
    return [];
  });

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${span} ${span}">`,
    `<rect width="${span}" height="${span}"${shape === 'rounded' ? ` rx="${GRID_RADIUS + MARGIN}"` : ''} fill="${colors.wood}"/>`,
    `<g fill="none" stroke="${colors.gridLine}" stroke-width="${LINE}">`,
    `<rect x="${MARGIN}" y="${MARGIN}" width="${gridSpan}" height="${gridSpan}" rx="${GRID_RADIUS}"/>`,
    `<path d="${inner}"/>`,
    '</g>',
    ...(size === 9 ? STARS_9 : []).map((i) => circle(i, STAR_RADIUS, `fill="${colors.gridLine}"`)),
    ...stones,
    '</svg>',
  ].join('');
}
