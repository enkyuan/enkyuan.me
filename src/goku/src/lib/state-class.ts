import * as stylex from '@stylexjs/stylex';

/**
 * Base UI exposes interaction state (highlighted, selected, open…) through a `className`
 * callback. This adapts that callback to StyleX so state styling still comes from
 * `stylex.create`, never from hand-written class strings.
 *
 *   <Select.Item className={stateClass((s) => [styles.item, s.highlighted && styles.active])} />
 */
type StyleList = ReadonlyArray<stylex.StyleXStyles | boolean | null | undefined>;

export function stateClass<State>(pick: (state: State) => StyleList): (state: State) => string | undefined {
  return (state) => stylex.props(...pick(state)).className;
}
