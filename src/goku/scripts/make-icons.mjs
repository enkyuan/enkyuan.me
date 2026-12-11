// Renders Goku's static icons into public/favicon from the same drawing as the live favicon
// (src/lib/board-icon.ts), at a fixed position: the seeded opening the enkyuan.me Work icon
// starts from. Run `bun run icons` after changing the drawing or the colours.
import { Resvg } from '@resvg/resvg-js';
import { boardIcon, ICON_COLORS } from '../src/lib/board-icon.ts';
import { applyMove, newGame } from '../src/lib/game/rules.ts';
import { chooseMove } from '../src/lib/player/goku.ts';
import { seededRng } from '../src/lib/player/rng.ts';

const SEED = 7;
const MOVES = 30;
const OUT = new URL('../public/favicon/', import.meta.url);

let state = newGame();
const rng = seededRng(SEED);
for (let i = 0; i < MOVES; i++) {
  const result = applyMove(state, chooseMove(state, rng));
  if (!result.ok) throw new Error(`Seeded move ${i} was illegal: ${result.reason}`);
  state = result.state;
}

// resvg doesn't parse oklch(), so the PNGs get the same colours converted to sRGB hex.
function oklchToHex(value) {
  const [L, C, H] = value.match(/[\d.]+/g).map(Number);
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const encode = (v) => {
    const c = Math.min(Math.max(v, 0), 1);
    return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055));
  };
  return `#${linear.map((v) => encode(v).toString(16).padStart(2, '0')).join('')}`;
}
const hex = Object.fromEntries(Object.entries(ICON_COLORS).map(([name, value]) => [name, oklchToHex(value)]));

const write = (name, data) => Bun.write(new URL(name, OUT), data);
const png = (shape, px) =>
  new Resvg(boardIcon(state.board, state.size, shape, hex), { fitTo: { mode: 'width', value: px } }).render().asPng();

await write('board.svg', `${boardIcon(state.board, state.size)}\n`);
for (const px of [16, 32, 96]) await write(`${px}.png`, png('rounded', px));
await write('apple.png', png('square', 180));
for (const px of [192, 512]) await write(`${px}.png`, png('square', px));
console.log(`Wrote board.svg and 6 PNGs to public/favicon (seed ${SEED}, ${MOVES} moves).`);
