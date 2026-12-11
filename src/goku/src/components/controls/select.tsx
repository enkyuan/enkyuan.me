import { Select as BaseSelect } from '@base-ui/react/select';
import * as stylex from '@stylexjs/stylex';
import { Morph } from '@/components/text/morph';
import { stateClass } from '@/lib/state-class';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, font, motion, radius, space, text } from '@/theme/tokens.stylex';

type Props<T extends number> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  /** Renders an option, e.g. 16 → "16 games". */
  format: (value: T) => string;
  disabled?: boolean;
};

export function Select<T extends number>({ label, options, value, onChange, format, disabled }: Props<T>) {
  const items = options.map((v) => ({ value: v, label: format(v) }));
  return (
    <BaseSelect.Root
      items={items}
      value={value}
      onValueChange={(next) => {
        if (next != null) onChange(next);
      }}
      disabled={disabled}
    >
      <BaseSelect.Trigger aria-label={label} {...stylex.props(styles.trigger)}>
        <BaseSelect.Value>{(v: T) => <Morph kind="choice">{format(v)}</Morph>}</BaseSelect.Value>
        {/* Drawn like SF Symbols' chevron.down: round caps and joins, stroke matched to the label's weight. */}
        <BaseSelect.Icon {...stylex.props(styles.icon)}>
          <svg width="11" height="7" viewBox="0 0 11 7" fill="none" aria-hidden="true" {...stylex.props(styles.chevron)}>
            <path
              d="M1 1.25 5.5 5.75 10 1.25"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
      <BaseSelect.Portal>
        <BaseSelect.Positioner sideOffset={6} alignItemWithTrigger={false} {...stylex.props(styles.positioner)}>
          <BaseSelect.Popup
            className={stateClass<BaseSelect.Popup.State>((s) => [
              styles.popup,
              s.transitionStatus === 'starting' && styles.popupHidden,
              s.transitionStatus === 'ending' && [styles.popupHidden, styles.popupExit],
            ])}
          >
            <BaseSelect.List>
              {items.map((item) => (
                <BaseSelect.Item
                  key={item.value}
                  value={item.value}
                  className={stateClass<BaseSelect.Item.State>((s) => [styles.item, s.highlighted && styles.itemActive])}
                >
                  <BaseSelect.ItemText>{item.label}</BaseSelect.ItemText>
                  {/* Drawn like SF Symbols' checkmark, at the label's 400 weight. Trailing, so labels never shift. */}
                  <BaseSelect.ItemIndicator {...stylex.props(styles.check)}>
                    <svg width="12" height="10" viewBox="0 0 12 10" fill="none" aria-hidden="true">
                      <path
                        d="M1.5 5.25 4.5 8.25 10.5 1.5"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </BaseSelect.ItemIndicator>
                </BaseSelect.Item>
              ))}
            </BaseSelect.List>
          </BaseSelect.Popup>
        </BaseSelect.Positioner>
      </BaseSelect.Portal>
    </BaseSelect.Root>
  );
}

const styles = stylex.create({
  trigger: {
    WebkitTapHighlightColor: 'transparent',
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderStyle: 'solid',
    borderWidth: 1,
    gap: space.xs,
    alignItems: 'center',
    backgroundColor: {
      default: colors.canvas,
      ':hover': {
        default: null,
        [breakpoints.hover]: colors.surface,
      },
    },
    color: colors.ink,
    cursor: 'pointer',
    display: 'inline-flex',
    fontFamily: font.sans,
    fontSize: text.ui,
    fontVariantNumeric: 'tabular-nums',
    outlineColor: colors.focusRing,
    outlineOffset: 2,
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: 2,
    paddingInlineEnd: 14,
    paddingInlineStart: space.md,
    height: 44,
  },
  icon: {
    color: colors.inkMuted,
    display: 'flex',
  },
  // Flex centres the box; 1px down puts the chevron on the label's cap-height middle instead.
  chevron: {
    display: 'block',
    transform: 'translateY(1px)',
  },
  positioner: {
    outlineStyle: 'none',
    zIndex: 10,
  },
  popup: {
    padding: space.xxs,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderStyle: 'solid',
    borderWidth: 1,
    backgroundColor: colors.canvas,
    boxShadow: `0 8px 24px ${colors.shadow}`,
    outlineStyle: 'none',
    transformOrigin: 'var(--transform-origin)',
    transitionDuration: motion.quick,
    transitionProperty: 'opacity, scale',
    transitionTimingFunction: motion.easeOut,
    minWidth: 'var(--anchor-width)',
  },
  // Base UI holds the popup in these states for one frame on open and until the transition ends on close.
  popupHidden: {
    opacity: 0,
    scale: {
      default: 1,
      [breakpoints.motionOk]: 0.97,
    },
  },
  popupExit: {
    transitionDuration: '100ms',
  },
  item: {
    borderRadius: radius.sm,
    gap: space.md,
    paddingBlock: space.xs,
    paddingInline: space.sm,
    alignItems: 'center',
    color: colors.ink,
    cursor: 'pointer',
    display: 'flex',
    fontFamily: font.sans,
    fontSize: text.ui,
    justifyContent: 'space-between',
    outlineColor: colors.focusRing,
    outlineOffset: -2,
    outlineStyle: 'none',
    outlineWidth: 2,
    userSelect: 'none',
  },
  // Keyboard focus stays on the items, and the surface fill alone is too faint to find (1.08:1), so the ring marks it.
  itemActive: {
    backgroundColor: colors.surface,
    outlineStyle: 'solid',
  },
  check: {
    color: colors.ink,
    display: 'flex',
  },
});
