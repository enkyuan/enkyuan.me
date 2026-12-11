import { Button as BaseButton } from '@base-ui/react/button';
import * as stylex from '@stylexjs/stylex';
import type { ComponentProps } from 'react';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, font, motion, radius, space, text } from '@/theme/tokens.stylex';

type Props = Omit<ComponentProps<typeof BaseButton>, 'className' | 'style'> & {
  /** `solid` is the one primary action in an area. `quiet` is everything else. */
  variant?: 'solid' | 'quiet';
  /** Renders a link that looks like a button. */
  href?: string;
};

export function Button({ variant = 'solid', href, disabled, ...rest }: Props) {
  const look = stylex.props(
    styles.base,
    variant === 'solid' ? styles.solid : styles.quiet,
    href != null && styles.anchor,
    disabled && styles.disabled,
    // Holds the resting colour, so a disabled button doesn't light up on hover.
    disabled && (variant === 'solid' ? styles.solidDisabled : styles.quietDisabled),
  );
  if (href != null) return <BaseButton {...rest} {...look} nativeButton={false} render={<a href={href} />} />;
  return <BaseButton {...rest} disabled={disabled} {...look} />;
}

const styles = stylex.create({
  base: {
    WebkitTapHighlightColor: 'transparent',
    borderColor: 'transparent',
    borderRadius: radius.pill,
    borderStyle: 'solid',
    borderWidth: 1,
    paddingInline: space.lg,
    alignItems: 'center',
    cursor: 'pointer',
    display: 'inline-flex',
    flexShrink: 0,
    fontFamily: font.sans,
    fontSize: text.ui,
    fontWeight: font.medium,
    justifyContent: 'center',
    outlineColor: colors.focusRing,
    outlineOffset: 2,
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: 2,
    scale: {
      default: 1,
      ':active': 0.96,
    },
    transitionDuration: motion.press,
    transitionProperty: 'background-color, scale',
    transitionTimingFunction: motion.easeOut,
    userSelect: 'none',
    whiteSpace: 'nowrap',
    height: 44,
  },
  solid: {
    backgroundColor: {
      default: colors.action,
      ':hover': {
        default: null,
        [breakpoints.hover]: colors.actionHover,
      },
    },
    color: colors.actionInk,
  },
  quiet: {
    borderColor: colors.border,
    backgroundColor: {
      default: colors.canvas,
      ':hover': {
        default: null,
        [breakpoints.hover]: colors.surface,
      },
    },
    color: colors.ink,
  },
  anchor: {
    textDecorationLine: 'none',
  },
  disabled: {
    cursor: 'not-allowed',
    opacity: 0.45,
    scale: 1,
  },
  solidDisabled: {
    backgroundColor: colors.action,
  },
  quietDisabled: {
    backgroundColor: colors.canvas,
  },
});
