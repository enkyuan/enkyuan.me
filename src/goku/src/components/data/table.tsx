import * as stylex from '@stylexjs/stylex';
import { colors } from '@/theme/colors.stylex';
import { space, text } from '@/theme/tokens.stylex';

type Props = {
  columns: string[];
  /** Each row has one cell per column. The first column is left-aligned, the rest right-aligned. */
  rows: string[][];
};

export function Table({ columns, rows }: Props) {
  return (
    <table {...stylex.props(styles.table)}>
      <thead>
        <tr>
          {columns.map((c, i) => (
            <th key={c} scope="col" {...stylex.props(styles.cell, styles.head, i > 0 && styles.end)}>
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) => (
              <td key={i} {...stylex.props(styles.cell, i > 0 && styles.end)}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const styles = stylex.create({
  table: {
    borderCollapse: 'collapse',
    fontSize: text.ui,
    width: '100%',
  },
  cell: {
    paddingBlock: space.sm,
    borderBlockEndColor: colors.border,
    borderBlockEndStyle: 'solid',
    borderBlockEndWidth: 1,
    color: colors.ink,
    fontVariantNumeric: 'tabular-nums',
    textAlign: 'start',
    // Multi-line cells read from their first line, and wrap without leaving a lone word behind.
    textWrap: 'pretty',
    verticalAlign: 'top',
  },
  head: {
    color: colors.inkMuted,
    fontWeight: 'inherit',
  },
  end: {
    textAlign: 'end',
  },
});
