import * as stylex from '@stylexjs/stylex';
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { toLabel } from '@/lib/game/coords';
import type { Board, Color, GameState } from '@/lib/game/types';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, motion, radius } from '@/theme/tokens.stylex';

type Props = {
  state: GameState;
  /** Accessible name for the whole board. */
  label: string;
  /** Present → the board has a click/keyboard layer. Absent → it is a picture. */
  onPlay?: (index: number) => void;
  /** False while it is not the person's turn. The layer stays mounted so focus survives. */
  canPlay?: boolean;
  size?: 'full' | 'thumb';
  /** Sizing from the parent. The board is always square. */
  style?: stylex.StyleXStyles<{ height?: string; width?: string }>;
};

/** Star points for 9x9; other sizes draw none. */
const HOSHI_9 = [20, 24, 40, 56, 60];
const STONE_RADIUS = 0.45;

/**
 * Which points gained or lost a stone since the last committed board.
 * The first render reports nothing, so a board never animates in on mount.
 */
function useBoardChanges(board: Board) {
  const previous = useRef<Board | null>(null);
  const changes = useMemo(() => {
    const before = previous.current;
    const placed = new Set<number>();
    const removed: { index: number; color: Color }[] = [];
    if (before && before.length === board.length) {
      for (let i = 0; i < board.length; i++) {
        const was = before[i];
        if (was == null && board[i] != null) placed.add(i);
        else if (was != null && board[i] == null) removed.push({ index: i, color: was });
      }
    }
    return { placed, removed };
  }, [board]);
  useEffect(() => {
    previous.current = board;
  }, [board]);
  return changes;
}

/**
 * Geometry: the SVG viewBox is (size + 1) units square and line `i` sits at coordinate `i + 1`,
 * leaving one empty cell of wood on every side. The playable overlay is a CSS grid inset by
 * half a cell so each button is centred on its intersection.
 */
export function GoBoard({ state, label, onPlay, canPlay = true, size: variant = 'full', style }: Props) {
  const { size, board, lastMove, moveNumber } = state;
  const extent = size + 1;
  const last = lastMove?.move.kind === 'play' ? lastMove.move.index : null;
  const lines = Array.from({ length: size }, (_, i) => i + 1);
  const { placed, removed } = useBoardChanges(board);
  const at = (i: number) => ({ cx: (i % size) + 1, cy: Math.floor(i / size) + 1 });

  return (
    // A board you can play on is a group of point buttons; one you only watch is a single picture with a name.
    <div
      role={onPlay ? 'group' : 'img'}
      aria-label={label}
      {...stylex.props(styles.board, variant === 'thumb' && styles.thumb, style)}
    >
      <svg viewBox={`0 0 ${extent} ${extent}`} aria-hidden="true" {...stylex.props(styles.fill)}>
        {lines.map((p) => (
          <g key={p}>
            <line x1={1} y1={p} x2={size} y2={p} {...stylex.props(styles.line)} />
            <line x1={p} y1={1} x2={p} y2={size} {...stylex.props(styles.line)} />
          </g>
        ))}
        {size === 9 && HOSHI_9.map((i) => <circle key={i} {...at(i)} r={0.07} {...stylex.props(styles.hoshi)} />)}
        {removed.map(({ index, color }) => (
          <circle
            key={`gone-${moveNumber}-${index}`}
            {...at(index)}
            r={STONE_RADIUS}
            {...stylex.props(styles.stone, color === 'black' ? styles.black : styles.white, styles.leave)}
          />
        ))}
        {board.map((point, i) =>
          point == null ? null : (
            <circle
              key={i}
              {...at(i)}
              r={STONE_RADIUS}
              {...stylex.props(styles.stone, point === 'black' ? styles.black : styles.white, placed.has(i) && styles.enter)}
            />
          ),
        )}
        {last != null && board[last] != null && (
          <circle
            key={`mark-${moveNumber}`}
            {...at(last)}
            r={0.14}
            {...stylex.props(styles.lastMark, board[last] === 'black' ? styles.markOnBlack : styles.markOnWhite, styles.markIn)}
          />
        )}
      </svg>
      {onPlay && <PlayLayer state={state} onPlay={onPlay} canPlay={canPlay} />}
    </div>
  );
}

/**
 * One button per intersection, with a roving tab stop so the board is a single Tab stop. Hovering
 * or focusing an open point previews a stone in the colour to play.
 */
function PlayLayer({ state, onPlay, canPlay }: Required<Pick<Props, 'state' | 'onPlay' | 'canPlay'>>) {
  const { size, board, toPlay } = state;
  const center = Math.floor((size * size) / 2);
  const [cursor, setCursor] = useState(center);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (to: number) => {
    setCursor(to);
    buttons.current[to]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const next: Record<string, number | null> = {
      ArrowUp: row > 0 ? index - size : null,
      ArrowDown: row < size - 1 ? index + size : null,
      ArrowLeft: col > 0 ? index - 1 : null,
      ArrowRight: col < size - 1 ? index + 1 : null,
    };
    const to = next[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (to !== null) move(to);
  };

  return (
    <div {...stylex.props(styles.fill, styles.grid(size))}>
      {board.map((point, i) => {
        const name = `${toLabel(i, size)}, ${point ?? 'empty'}`;
        // Occupied points stay clickable: `play()` decides legality, and the page shows its reason.
        const preview = canPlay && point == null;
        return (
          <button
            key={i}
            ref={(el) => {
              buttons.current[i] = el;
            }}
            type="button"
            aria-label={name}
            aria-disabled={!canPlay}
            tabIndex={i === cursor ? 0 : -1}
            onFocus={() => setCursor(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
            onClick={() => canPlay && onPlay(i)}
            {...stylex.props(styles.cell, !preview && styles.cellTaken, stylex.defaultMarker())}
          >
            {preview && <span {...stylex.props(styles.ghost, toPlay === 'black' ? styles.ghostBlack : styles.ghostWhite)} />}
          </button>
        );
      })}
    </div>
  );
}

const fadeIn = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

/** A stone lands: a touch larger, then settles. Starts at 1.06, never from nothing. */
const settle = stylex.keyframes({
  from: { opacity: 0, transform: 'scale(1.06)' },
  to: { opacity: 1, transform: 'scale(1)' },
});

const fadeOut = stylex.keyframes({
  from: { opacity: 1 },
  to: { opacity: 0 },
});

/** A captured stone shrinks a little as it fades. Reduced motion keeps only the fade. */
const shrinkOut = stylex.keyframes({
  from: { opacity: 1, transform: 'scale(1)' },
  to: { opacity: 0, transform: 'scale(0.96)' },
});

const styles = stylex.create({
  board: {
    borderColor: colors.woodEdge,
    borderRadius: radius.md,
    borderStyle: 'solid',
    borderWidth: 1,
    aspectRatio: '1',
    backgroundColor: colors.wood,
    boxShadow: `inset 0 1px 0 ${colors.woodHighlight}, 0 1px 2px ${colors.shadow}`,
    boxSizing: 'border-box',
    flexShrink: 0,
    position: 'relative',
    width: '100%',
  },
  thumb: {
    borderRadius: radius.sm,
    boxShadow: 'none',
  },
  fill: {
    display: 'block',
    insetBlockStart: 0,
    insetInlineStart: 0,
    position: 'absolute',
    height: '100%',
    width: '100%',
  },
  line: {
    stroke: colors.gridLine,
    strokeWidth: 1,
    vectorEffect: 'non-scaling-stroke',
  },
  hoshi: {
    fill: colors.gridLine,
  },
  stone: {
    transformBox: 'fill-box',
    transformOrigin: 'center',
  },
  black: {
    fill: colors.stoneBlack,
  },
  white: {
    fill: colors.stoneWhite,
    stroke: colors.stoneWhiteEdge,
    strokeWidth: 1,
    vectorEffect: 'non-scaling-stroke',
  },
  enter: {
    animationDuration: motion.settle,
    animationFillMode: 'both',
    animationName: {
      default: fadeIn,
      [breakpoints.motionOk]: settle,
    },
    animationTimingFunction: motion.easeOut,
  },
  leave: {
    animationDuration: motion.exit,
    animationFillMode: 'both',
    animationName: {
      default: fadeOut,
      [breakpoints.motionOk]: shrinkOut,
    },
    animationTimingFunction: motion.easeOut,
    pointerEvents: 'none',
  },
  lastMark: {
    fill: 'none',
    strokeWidth: 1.5,
    vectorEffect: 'non-scaling-stroke',
  },
  markOnBlack: {
    stroke: colors.stoneWhite,
  },
  markOnWhite: {
    stroke: colors.stoneBlack,
  },
  markIn: {
    animationDelay: '80ms',
    animationDuration: motion.quick,
    animationFillMode: 'both',
    animationName: fadeIn,
    animationTimingFunction: 'ease',
  },
  grid: (size: number) => ({
    padding: `calc(100% / ${(size + 1) * 2})`,
    boxSizing: 'border-box',
    display: 'grid',
    gridTemplateColumns: `repeat(${size}, 1fr)`,
    gridTemplateRows: `repeat(${size}, 1fr)`,
  }),
  cell: {
    WebkitTapHighlightColor: 'transparent',
    padding: 0,
    borderRadius: radius.pill,
    borderStyle: 'none',
    alignItems: 'center',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'center',
    outlineColor: colors.focusRing,
    outlineOffset: -2,
    outlineStyle: {
      default: 'none',
      ':focus-visible': 'solid',
    },
    outlineWidth: 2,
  },
  cellTaken: {
    cursor: 'default',
  },
  // Hover preview. High-frequency, so it appears instantly. A tap plays at once, so it never latches on touch.
  ghost: {
    borderRadius: radius.pill,
    opacity: {
      default: 0,
      [stylex.when.ancestor(':focus-visible')]: 0.4,
      [stylex.when.ancestor(':hover')]: 0.4,
    },
    pointerEvents: 'none',
    height: '90%',
    width: '90%',
  },
  ghostBlack: {
    backgroundColor: colors.stoneBlack,
  },
  ghostWhite: {
    backgroundColor: colors.stoneWhite,
  },
});
