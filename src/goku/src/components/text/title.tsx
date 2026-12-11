import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { font, text } from '@/theme/tokens.stylex';

/** The page's one `h1`, set in Zodiak. */
export function Title({ children }: { children: ReactNode }) {
  return <h1 {...stylex.props(styles.title)}>{children}</h1>;
}

const styles = stylex.create({
  title: {
    marginBlock: 0,
    fontFamily: font.display,
    fontSize: text.title,
    fontWeight: font.bold,
    letterSpacing: '-0.01em',
    lineHeight: 1.25,
    textWrap: 'balance',
  },
});
