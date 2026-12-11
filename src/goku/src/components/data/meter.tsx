import { Meter as BaseMeter } from '@base-ui/react/meter';
import * as stylex from '@stylexjs/stylex';
import { Morph } from '@/components/text/morph';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, font, layout, motion, radius, space, text } from '@/theme/tokens.stylex';

type Props = {
  /** Black's win estimate, 0–1. White's is the remainder. */
  black: number;
};

/**
 * Vertical win bar: White's share on top, Black's fill rising from the bottom.
 * Base UI's BaseMeter.Indicator only fills horizontally, so the fill is drawn here.
 */
export function Meter({ black }: Props) {
  const blackPct = Math.round(Math.min(Math.max(black, 0), 1) * 100);
  const whitePct = 100 - blackPct;

  return (
    <BaseMeter.Root
      value={blackPct}
      aria-label="Win estimate"
      getAriaValueText={() => `Black ${blackPct}%, White ${whitePct}%`}
      {...stylex.props(styles.root)}
    >
      <span aria-hidden="true" {...stylex.props(styles.side)}>W</span>
      <BaseMeter.Track {...stylex.props(styles.track)}>
        <div {...stylex.props(styles.fill(blackPct))} />
        <Values white={whitePct} black={blackPct} />
        {/* The same numbers in white, clipped to the fill, so each digit is light exactly where it sits on black. */}
        <Values white={whitePct} black={blackPct} style={[styles.onFill, styles.clip(blackPct)]} />
      </BaseMeter.Track>
      <span aria-hidden="true" {...stylex.props(styles.side)}>B</span>
    </BaseMeter.Root>
  );
}

/** Both percentages, White's at the top and Black's at the bottom, as one layer over the track. */
function Values({ white, black, style }: { white: number; black: number; style?: stylex.StyleXStyles }) {
  return (
    <span aria-hidden="true" {...stylex.props(styles.values, style)}>
      <span {...stylex.props(styles.value, styles.top)}>
        <Morph kind="gauge">{String(white)}</Morph>
      </span>
      <span {...stylex.props(styles.value, styles.bottom)}>
        <Morph kind="gauge">{String(black)}</Morph>
      </span>
    </span>
  );
}

const styles = stylex.create({
  root: {
    gap: space.xs,
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    flexShrink: 0,
    width: layout.meter,
  },
  side: {
    color: colors.inkFaint,
    fontSize: text.label,
  },
  track: {
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: colors.canvas,
    boxSizing: 'border-box',
    flexGrow: 1,
    position: 'relative',
    width: '100%',
  },
  // Full-height bar scaled from the bottom: transform skips layout, so the change stays on the compositor.
  fill: (pct: number) => ({
    backgroundColor: colors.stoneBlack,
    insetBlockEnd: 0,
    insetInlineStart: 0,
    position: 'absolute',
    transform: `scaleY(${pct / 100})`,
    transformOrigin: 'bottom',
    transitionDuration: {
      default: '0s',
      [breakpoints.motionOk]: motion.settle,
    },
    transitionProperty: 'transform',
    transitionTimingFunction: motion.easeStandard,
    height: '100%',
    width: '100%',
  }),
  values: {
    inset: 0,
    color: colors.ink,
    position: 'absolute',
  },
  onFill: {
    color: colors.actionInk,
  },
  // Cuts the white layer to the fill's top edge, moving with the same timing as the fill's scale.
  clip: (pct: number) => ({
    clipPath: `inset(${100 - pct}% 0 0 0)`,
    transitionDuration: {
      default: '0s',
      [breakpoints.motionOk]: motion.settle,
    },
    transitionProperty: 'clip-path',
    transitionTimingFunction: motion.easeStandard,
  }),
  value: {
    fontSize: text.label,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: font.medium,
    insetInlineStart: 0,
    position: 'absolute',
    textAlign: 'center',
    width: '100%',
  },
  top: {
    insetBlockStart: space.xs,
  },
  bottom: {
    insetBlockEnd: space.xs,
  },
});
