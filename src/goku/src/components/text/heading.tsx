import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { font, space, text } from '@/theme/tokens.stylex';

/** A section heading (`h2`). `id` lets the section name itself with `aria-labelledby`. */
export function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} {...stylex.props(styles.heading)}>
      {children}
    </h2>
  );
}

const styles = stylex.create({
  heading: {
    fontSize: text.heading,
    fontWeight: font.semibold,
    letterSpacing: '-0.005em',
    lineHeight: 1.3,
    marginBlockEnd: space.sm,
    marginBlockStart: space.xxl,
    textWrap: 'balance',
  },
});
