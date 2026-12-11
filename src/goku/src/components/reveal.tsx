import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { breakpoints, motion } from '@/theme/tokens.stylex';

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const riseIn = stylex.keyframes({
  from: { filter: 'blur(4px)', opacity: 0, transform: 'translateY(12px)' },
  to: { filter: 'blur(0)', opacity: 1, transform: 'translateY(0)' },
});

type Props = {
  children: ReactNode;
  /** Position in the stagger. Each step starts 100ms after the previous one. */
  order?: number;
  style?: stylex.StyleXStyles;
  /** Mount without the entrance, e.g. when paging back to content that already arrived once. */
  instant?: boolean;
};

/**
 * One-time entrance for infrequent moments (first page load, a finished rollout).
 * Rises and un-blurs; under reduced motion it only fades.
 */
export function Reveal({ children, order = 0, style, instant = false }: Props) {
  return <div {...stylex.props(!instant && styles.base, !instant && styles.delay(order), style)}>{children}</div>;
}

const styles = stylex.create({
  base: {
    animationDuration: motion.enter,
    animationFillMode: 'both',
    animationName: {
      default: fadeIn,
      [breakpoints.motionOk]: riseIn,
    },
    animationTimingFunction: motion.easeOut,
  },
  delay: (order: number) => ({
    animationDelay: `calc(${order} * ${motion.stagger})`,
  }),
});
