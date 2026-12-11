import * as stylex from '@stylexjs/stylex';
import { Morph, type MorphKind } from '@/components/text/morph';
import { colors } from '@/theme/colors.stylex';
import { font, radius, space, text } from '@/theme/tokens.stylex';

/** `kind` says what the value is, which picks how it morphs when it changes. */
export type Stat = { label: string; value: string; kind: MorphKind };

/*
 * Columns follow the panel's own width, not the viewport's. Every value stays on one line, so a
 * column must fit the longest one ("18 stones · 12 territory", about 170px at 15px).
 *   under 420px: one row per stat, label leading and value trailing
 *   420px up:    2 columns
 *   780px up:    4 columns
 */
const STACKED = '@container (min-width: 420px)';
// Column ranges don't overlap, so their order in a style object doesn't matter.
const TWO_COLUMNS = '@container (min-width: 420px) and (max-width: 779.98px)';
const FOUR_COLUMNS = '@container (min-width: 780px)';

/** Labelled readouts that change while a game runs. */
export function Stats({ stats }: { stats: Stat[] }) {
  return (
    <div {...stylex.props(styles.container)}>
      <dl {...stylex.props(styles.grid)}>
        {stats.map(({ label, value, kind }) => (
          <div key={label} {...stylex.props(styles.item)}>
            <dt {...stylex.props(styles.label)}>{label}</dt>
            <dd {...stylex.props(styles.value)}>
              <Morph kind={kind}>{value}</Morph>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const styles = stylex.create({
  container: {
    containerType: 'inline-size',
  },
  grid: {
    margin: 0,
    padding: space.md,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    columnGap: space.md,
    display: 'grid',
    gridTemplateColumns: {
      [FOUR_COLUMNS]: 'repeat(4, minmax(0, 1fr))',
      [TWO_COLUMNS]: 'repeat(2, minmax(0, 1fr))',
      default: 'minmax(0, 1fr)',
    },
    rowGap: {
      [STACKED]: space.md,
      default: space.xs,
    },
  },
  item: {
    gap: {
      [STACKED]: space.xxs,
      default: space.md,
    },
    alignItems: {
      [STACKED]: 'stretch',
      default: 'baseline',
    },
    display: 'flex',
    flexDirection: {
      [STACKED]: 'column',
      default: 'row',
    },
    justifyContent: {
      [STACKED]: 'flex-start',
      default: 'space-between',
    },
    minWidth: 0,
  },
  label: {
    color: colors.inkMuted,
    flexShrink: 0,
    fontSize: text.label,
  },
  value: {
    margin: 0,
    color: colors.ink,
    fontSize: text.ui,
    fontVariantNumeric: 'tabular-nums',
    fontWeight: font.regular,
    whiteSpace: 'nowrap',
  },
});
