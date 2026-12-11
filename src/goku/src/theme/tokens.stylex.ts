import * as stylex from '@stylexjs/stylex';

/** 4px grid. */
export const space = stylex.defineConsts({
  xxs: '4px',
  xs: '8px',
  sm: '12px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
  xxxl: '64px',
});

/**
 * Hero spacing. Tracks viewport height, and tightens on screens under 600px tall (the literal
 * matches `breakpoints.short`) so the board and the primary action keep their room.
 */
export const hero = stylex.defineVars({
  /** Gaps between the intro, the board and the actions. */
  gap: {
    default: 'clamp(10px, 2.2dvh, 24px)',
    '@media (max-height: 600px)': '8px',
  },
  /** Page padding above and below the hero. */
  inset: {
    default: 'clamp(12px, 3dvh, 64px)',
    '@media (max-height: 600px)': '10px',
  },
});

export const radius = stylex.defineConsts({
  sm: '8px',
  md: '10px',
  /** Select popup: item radius (sm) + popup padding (xxs). */
  lg: '12px',
  pill: '999px',
});

export const font = stylex.defineConsts({
  sans: "'Inter Variable', Inter, system-ui, -apple-system, sans-serif",
  /** The page title only. Fontshare serves Zodiak in Bold (700). */
  display: "Zodiak, Georgia, 'Times New Roman', serif",
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
});

/** Font sizes in rem, so they follow the reader's browser text size (13, 15, 17, 22, 19px at the default 16px). */
export const text = stylex.defineConsts({
  label: '0.8125rem',
  ui: '0.9375rem',
  body: '1.0625rem',
  bodyLeading: '1.6',
  title: '1.375rem',
  heading: '1.1875rem',
});

export const layout = stylex.defineConsts({
  /** Page column bounds. Between them the column tracks viewport height (see `column` in app/app.tsx). */
  columnMin: '320px',
  columnMax: '960px',
  /** Height of the hero intro (title, paragraph, links) until the page measures the real one. */
  introHeight: '154px',
  measure: '68ch',
  meter: '36px',
  /**
   * Smallest side-by-side board: 24px points inside its 1px border, the WCAG 2.5.8 target size.
   * On screens too short for it the page scrolls. Stacked boards get there through `columnMin`.
   */
  boardMin: '242px',
  /** Narrowest the intro gets beside the board before the board stops growing. Below it the links wrap. */
  introMin: '248px',
});

/** Durations and curves. Exits are shorter than enters. */
export const motion = stylex.defineConsts({
  press: '150ms',
  quick: '150ms',
  settle: '240ms',
  enter: '300ms',
  exit: '150ms',
  stagger: '100ms',
  easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
  easeStandard: 'cubic-bezier(0.2, 0, 0, 1)',
});

export const breakpoints = stylex.defineConsts({
  /** Short screens: tighter hero spacing and a smaller intro (see `hero`). */
  short: '@media (max-height: 600px)',
  /**
   * Short, wider-than-tall screens: too short to stack the text above the board, so they sit side
   * by side. 550px wide leaves a 200px intro beside a `layout.boardMin` board and its meter;
   * narrower short screens stack and scroll.
   */
  shortLandscape: '@media (max-height: 560px) and (min-aspect-ratio: 5/4) and (min-width: 550px)',
  hover: '@media (hover: hover)',
  motionOk: '@media (prefers-reduced-motion: no-preference)',
});
