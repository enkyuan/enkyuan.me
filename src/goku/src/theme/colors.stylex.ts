import * as stylex from '@stylexjs/stylex';

/**
 * Every colour in the app. Components reference these vars and never write a colour literal.
 * Neutrals are achromatic (C = 0). Wood shares one hue (72.5); stones share another (84.6).
 * Contrast (WCAG 2) against `canvas`: ink 18.4:1, inkMuted 6.4:1, inkFaint 4.7:1.
 */
export const colors = stylex.defineVars({
  canvas: 'oklch(1 0 0)',
  surface: 'oklch(0.973 0 0)',
  border: 'oklch(0.924 0 0)',

  ink: 'oklch(0.191 0 0)',
  inkMuted: 'oklch(0.485 0 0)',
  inkFaint: 'oklch(0.556 0 0)',

  action: 'oklch(0.191 0 0)',
  actionHover: 'oklch(0.32 0 0)',
  actionInk: 'oklch(1 0 0)',
  focusRing: 'oklch(0.191 0 0)',
  shadow: 'oklch(0 0 0 / 0.08)',

  wood: 'oklch(0.756 0.106 72.5)',
  woodEdge: 'oklch(0.688 0.109 72.5)',
  gridLine: 'oklch(0.344 0.053 72.5)',
  woodHighlight: 'oklch(0.82 0.09 72.5)',

  /** Brief flash on a figure that went up or down. Never the only cue: the figure itself changes. */
  rise: 'oklch(0.56 0.14 150)',
  fall: 'oklch(0.56 0.19 27)',

  stoneBlack: 'oklch(0.222 0 0)',
  stoneWhite: 'oklch(0.95 0.014 84.6)',
  /** Dark enough to outline white stones at 3.4:1 against the wood (WCAG 1.4.11). */
  stoneWhiteEdge: 'oklch(0.45 0.019 84.6)',
});
