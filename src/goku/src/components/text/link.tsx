import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, motion, text } from '@/theme/tokens.stylex';

type Props = {
  href: string;
  children: ReactNode;
  /**
   * Renders before the text, e.g. a brand mark. A link with an icon drops its underline: the
   * icon already marks it as a link. Receives the style that sizes it to the text.
   */
  icon?: (style: stylex.StyleXStyles) => ReactNode;
};

export function Link({ href, children, icon }: Props) {
  return (
    <a href={href} {...stylex.props(styles.link, icon != null && styles.withIcon)}>
      {icon?.(styles.icon)}
      {children}
    </a>
  );
}

const styles = stylex.create({
  link: {
    borderRadius: 4,
    color: {
      default: colors.inkMuted,
      ':hover': {
        default: null,
        [breakpoints.hover]: colors.ink,
      },
    },
    fontSize: text.body,
    outlineColor: colors.focusRing,
    outlineOffset: 4,
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: 2,
    textDecorationColor: {
      default: colors.border,
      ':hover': {
        default: null,
        [breakpoints.hover]: colors.inkMuted,
      },
    },
    textDecorationLine: 'underline',
    textDecorationThickness: 1,
    textUnderlineOffset: 4,
    transitionDuration: motion.quick,
    transitionProperty: 'color, text-decoration-color',
    transitionTimingFunction: 'ease',
  },
  withIcon: {
    textDecorationLine: 'none',
    // Keeps the icon on the same line as its first word.
    whiteSpace: 'nowrap',
  },
  // Cap-height tall and sitting on the baseline, so it lines up with the letters, not the line box.
  icon: {
    display: 'inline-block',
    marginInlineEnd: '0.3em',
    verticalAlign: 'baseline',
    height: '0.72em',
    width: 'auto',
  },
});
