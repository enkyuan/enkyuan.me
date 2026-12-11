import * as stylex from '@stylexjs/stylex';
import { numbers } from 'torph';
import { TextMorph, type TextMorphProps } from 'torph/react';
import { blur } from 'torph/plugins/blur';
import { countup } from 'torph/plugins/countup';
import { flap } from 'torph/plugins/flap';
import { mask } from 'torph/plugins/mask';
import { odometer } from 'torph/plugins/odometer';
import { reveal } from 'torph/plugins/reveal';
import { ripple } from 'torph/plugins/ripple';
import { slot } from 'torph/plugins/slot';
import { stamp } from 'torph/plugins/stamp';
import { trend } from 'torph/plugins/trend';
import { words } from 'torph/plugins/words';
import { colors } from '@/theme/colors.stylex';

/*
 * torph takes timing as a JS value, and StyleX constants only exist inside stylex.create, so this
 * mirrors `motion.easeOut` in theme/tokens.stylex.ts. Colour vars are real CSS vars at runtime.
 */
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)';

/**
 * What the text is, not how it moves. Each kind picks the torph plugins that suit what the
 * change means, and a duration that suits how often it happens: text that changes on every move
 * stays short and quiet, rare moments get more.
 */
export type MorphKind =
  /** A sentence that replaces the last one (move status, progress). Changed words come up from behind the line. */
  | 'message'
  /** The end of something (game result, rollout summary). Letters rise into focus, once. */
  | 'outcome'
  /** A percentage on a gauge. Each digit slides the way the value went. */
  | 'gauge'
  /** A number that only counts on (move number, timings). Turns like an odometer. */
  | 'counter'
  /** Quantities that build up (stones, territory, points). Counts through the values between. */
  | 'tally'
  /** Who is ahead, and by how much. Flashes green as it rises and red as it falls. */
  | 'score'
  /** A rare event worth a beat (a capture). New figure lands like a stamp. */
  | 'event'
  /** A rarely changing readout (passes). Flips over like a departure board. */
  | 'board'
  /** A chosen value (select). Each place turns over in its own box. */
  | 'choice'
  /** A button label. New letters pop out from where the label changed. */
  | 'label'
  /** A page range. Rolls up for the next page and down for the previous one. */
  | 'pageNext'
  | 'pagePrev';

type Preset = { plugins: NonNullable<TextMorphProps['plugins']>; duration: number };

const PRESETS: Record<MorphKind, Preset> = {
  message: { plugins: [numbers(), words(), mask({ from: 'auto', stagger: 0.04 })], duration: 260 },
  outcome: { plugins: [blur({ amount: '4px', rise: '0.3em', stagger: 0.012 })], duration: 420 },
  gauge: { plugins: [numbers()], duration: 240 },
  counter: { plugins: [odometer(), words(), mask({ from: 'auto' })], duration: 240 },
  tally: { plugins: [countup({ time: 240 }), words()], duration: 240 },
  score: { plugins: [trend({ up: colors.rise, down: colors.fall }), numbers(), words(), mask({ from: 'auto' })], duration: 300 },
  event: { plugins: [stamp({ lift: 0.12 }), numbers()], duration: 300 },
  board: { plugins: [flap({ flips: 3 })], duration: 300 },
  choice: { plugins: [reveal({ stagger: 0.06 })], duration: 240 },
  label: { plugins: [ripple({ spread: 0.4 })], duration: 260 },
  pageNext: { plugins: [slot({ direction: 'up' })], duration: 220 },
  pagePrev: { plugins: [slot({ direction: 'down' })], duration: 220 },
};

type Props = {
  /** Text that changes in place. */
  children: string;
  kind: MorphKind;
  style?: stylex.StyleXStyles;
};

/**
 * Text that morphs from its previous value. The only way the app animates changing copy, so each
 * kind of change looks the same everywhere it appears. torph swaps without animating under
 * reduced motion.
 */
export function Morph({ children, kind, style }: Props) {
  const { plugins, duration } = PRESETS[kind];
  return (
    <TextMorph plugins={plugins} duration={duration} ease={EASE_OUT} {...stylex.props(style)}>
      {children}
    </TextMorph>
  );
}
