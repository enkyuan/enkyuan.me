import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { colors } from '@/theme/colors.stylex';
import { layout, space, text } from '@/theme/tokens.stylex';

type Props = {
  children: ReactNode;
  tone?: 'default' | 'muted';
  /** `status` makes screen readers announce changes, for live progress text. */
  role?: 'status';
  /** Drop the block margins when a parent's gap already spaces it. */
  flush?: boolean;
  style?: stylex.StyleXStyles;
};

export function Paragraph({ children, tone = 'default', role, flush = false, style }: Props) {
  return (
    <p role={role} {...stylex.props(styles.body, tone === 'muted' && styles.muted, flush && styles.flush, style)}>
      {children}
    </p>
  );
}

const styles = stylex.create({
  body: {
    marginBlock: space.md,
    fontSize: text.body,
    lineHeight: text.bodyLeading,
    textWrap: 'pretty',
    maxWidth: layout.measure,
  },
  flush: {
    marginBlock: 0,
  },
  muted: {
    color: colors.inkMuted,
  },
});
