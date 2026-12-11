import * as stylex from '@stylexjs/stylex';
import { useRef } from 'react';
import { Button } from '@/components/controls/button';
import { Meter } from '@/components/data/meter';
import { Stats, type Stat } from '@/components/data/stats';
import { Table } from '@/components/data/table';
import { GoBoard } from '@/components/go-board';
import { MillionLogo } from '@/components/million-logo';
import { Reveal } from '@/components/reveal';
import { Heading } from '@/components/text/heading';
import { Link } from '@/components/text/link';
import { Morph } from '@/components/text/morph';
import { Paragraph } from '@/components/text/paragraph';
import { Title } from '@/components/text/title';
import { SOURCE_URL } from '@/config/site';
import { useFavicon } from '@/hooks/use-favicon';
import { colorName, HUMAN, useGame, type Mode } from '@/hooks/use-game';
import { useHeight } from '@/hooks/use-height';
import { areaScore } from '@/lib/game/scoring';
import type { GameState } from '@/lib/game/types';
import { evaluate } from '@/lib/player/goku';
import { colors } from '@/theme/colors.stylex';
import { breakpoints, font, hero, layout, space, text } from '@/theme/tokens.stylex';
import { Rollouts } from './rollouts';

const RULES = [
  ['Board', '9 × 9'],
  ['Scoring', 'Area: stones + territory'],
  ['Komi', '7 points to White'],
  ['Ko', 'Positional superko'],
  ['Suicide', 'Not allowed'],
  ['Game ends', 'Two passes in a row'],
];

const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`;

function gameStats(state: GameState, over: boolean, value: Record<'black' | 'white', number>): Stat[] {
  const score = areaScore(state.board, state.size, state.komi);
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  const leader = colorName(score.margin > 0 ? 'black' : 'white');
  return [
    {
      label: 'Move',
      kind: 'counter',
      value: over ? `${state.moveNumber} · Game over` : `${state.moveNumber} · ${colorName(state.toPlay)} next`,
    },
    { label: 'Area now', kind: 'score', value: score.margin === 0 ? 'Even incl. komi' : `${leader} +${Math.abs(score.margin)} incl. komi` },
    { label: 'Black', kind: 'tally', value: `${count(score.black.stones, 'stone')} · ${score.black.territory} territory` },
    { label: 'White', kind: 'tally', value: `${count(score.white.stones, 'stone')} · ${score.white.territory} territory` },
    { label: 'Value', kind: 'gauge', value: `B ${pct(value.black)} · W ${pct(value.white)}` },
    { label: 'Neutral', kind: 'tally', value: `${score.neutral} points` },
    { label: 'Captured', kind: 'event', value: `B ${state.captures.black} · W ${state.captures.white}` },
    { label: 'Passes', kind: 'board', value: `${state.passes.total} total · ${state.passes.consecutive} consecutive` },
  ];
}

function primaryLabel(mode: Mode, over: boolean): string {
  if (mode === 'watch') return 'Play against Goku';
  return over ? 'Play again' : 'Watch Goku';
}

export function App() {
  const game = useGame();
  const { mode, state, status, over } = game;
  useFavicon(state);
  const humanTurn = mode === 'play' && !over && state.toPlay === HUMAN;
  const introRef = useRef<HTMLDivElement>(null);
  const introHeight = useHeight(introRef);
  const value = evaluate(state);

  return (
    <main {...stylex.props(styles.page, introHeight != null && styles.introHeight(`${introHeight}px`))}>
      {/* Everything down to the primary action fits one viewport; the board takes whatever height is left. */}
      <section aria-label="Game" {...stylex.props(styles.column, styles.hero)}>
        <div ref={introRef} {...stylex.props(styles.intro)}>
          <Reveal order={0}>
            <Title>Goku</Title>
          </Reveal>
          <Reveal order={1}>
            <Paragraph flush style={styles.introText}>
              A small Go player that runs in your browser. It weighs each move by captures, liberties and eyes, then
              samples one. Built with inspiration from{' '}
              <Link href="https://million.dev" icon={(style) => <MillionLogo style={style} />}>
                million.dev
              </Link>
              .
            </Paragraph>
          </Reveal>
          <Reveal order={2} style={styles.links}>
            <Button href={SOURCE_URL}>View source</Button>
            <Link href="#rules">Read the rules</Link>
          </Reveal>
        </div>

        <div {...stylex.props(styles.stageArea)}>
          <div {...stylex.props(styles.stageColumn)}>
            <Reveal order={3} style={styles.stage}>
              <Meter black={value.black} />
              <GoBoard
                state={state}
                label={mode === 'play' ? 'Game board, you play Black' : 'Game board, Goku playing itself'}
                onPlay={mode === 'play' ? game.playAt : undefined}
                canPlay={humanTurn}
                style={styles.board}
              />
            </Reveal>

            {/* Lives under the board so the primary action lines up with the board's trailing edge. */}
            <Reveal order={4} style={styles.footer}>
              {/* Announces moves only while you play: in watch mode it would speak every 650ms. */}
              <p role="status" aria-live={mode === 'watch' ? 'off' : 'polite'} {...stylex.props(styles.status)}>
                <Morph kind={status.result ? 'outcome' : 'message'}>{status.text}</Morph>
                {status.ms != null && <Morph kind="counter" style={styles.ms}>{`${status.ms}ms`}</Morph>}
              </p>
              <div {...stylex.props(styles.actions)}>
                {mode === 'watch' && (
                  <Button variant="quiet" onClick={game.togglePause}>
                    <Morph kind="label">{game.paused ? 'Resume' : 'Pause'}</Morph>
                  </Button>
                )}
                {mode === 'play' && !over && (
                  <Button variant="quiet" onClick={game.passTurn} disabled={!humanTurn}>
                    Pass
                  </Button>
                )}
                {mode === 'play' && over && (
                  <Button variant="quiet" onClick={game.startWatching}>
                    Watch Goku
                  </Button>
                )}
                {/* One button whose label morphs, so it keeps focus and its place as the mode changes. */}
                <Button onClick={mode === 'play' && !over ? game.startWatching : game.startPlaying}>
                  <Morph kind="label">{primaryLabel(mode, over)}</Morph>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div {...stylex.props(styles.column, styles.details)}>
        <Stats stats={gameStats(state, over, value)} />

        <section aria-labelledby="rules">
          <Heading id="rules">Rules</Heading>
          <Table columns={['Setting', 'Value']} rows={RULES} />
          <Paragraph>
            Goku never reads ahead. Every move is judged on how the board looks one stone later, which is enough to
            punish loose stones and not much more.
          </Paragraph>
        </section>

        <hr {...stylex.props(styles.rule)} />

        <Rollouts />
      </div>
    </main>
  );
}

/*
 * Hero geometry. The intro (title, paragraph, links) is measured and published as
 * `--intro-height` on the page; the CSS falls back to `layout.introHeight` before the first
 * measurement. Under the board sits the footer (`FOOTER`). Beside the board sit the 36px meter
 * and its 8px gap, which leaves a 320px screen a 244px board: 24px points inside its 1px border.
 *
 * Each calc() is a flat sum: lightningcss, which StyleX's build runs, crashes on nested
 * parenthesised groups inside calc(). Functions such as min() and var() are fine.
 */
const INTRO = `var(--intro-height, ${layout.introHeight})`;
/** Under the board: the 24px status line, a 12px gap, then the 44px actions. */
const FOOTER = '80px';
/** Widest column whose board still fits the viewport height: board + meter + gap. */
const COLUMN_FROM_HEIGHT = `calc(100dvh - ${hero.inset} - ${hero.inset} - ${hero.gap} - ${hero.gap} - ${INTRO} - ${FOOTER} + ${layout.meter} + ${space.xs})`;
const COLUMN = `clamp(${layout.columnMin}, ${COLUMN_FROM_HEIGHT}, ${layout.columnMax})`;
/** The board's side when it fills the column: the column's width less the meter and its gap. */
const BOARD_FROM_WIDTH = `min(100cqw, ${COLUMN}) - ${layout.meter} - ${space.xs}`;
/** Side by side: the stage's width when the intro beside it is at its narrowest. */
const SIDE_STAGE_FROM_WIDTH = `min(100cqw, ${layout.columnMax}) - ${layout.introMin} - ${space.xl}`;

const styles = stylex.create({
  page: {
    paddingInline: space.md,
    backgroundColor: colors.canvas,
    color: colors.ink,
    // Lets the hero size itself from the page's width (cqw).
    containerType: 'inline-size',
    fontFamily: font.sans,
  },
  introHeight: (height: string) => ({
    '--intro-height': height,
  }),
  /*
   * As wide as the board the viewport's height allows, so the board fills the column and nothing
   * sits empty beside it. Side by side on short landscape screens, the board isn't under the text.
   */
  column: {
    marginInline: 'auto',
    maxWidth: {
      default: COLUMN,
      [breakpoints.shortLandscape]: layout.columnMax,
    },
  },
  hero: {
    paddingBlock: hero.inset,
    boxSizing: 'border-box',
    columnGap: space.xl,
    display: 'grid',
    gridTemplateColumns: {
      default: 'minmax(0, 1fr)',
      [breakpoints.shortLandscape]: 'minmax(0, 1fr) auto',
    },
    /*
     * The board row is never shorter than a board as wide as the column. When the column is at its
     * minimum width and the viewport is short, the hero grows and the page scrolls, rather than
     * leaving empty space beside the board.
     */
    gridTemplateRows: {
      default: `auto minmax(calc(${BOARD_FROM_WIDTH} + ${FOOTER} + ${hero.gap}), 1fr)`,
      [breakpoints.shortLandscape]: 'minmax(0, 1fr)',
    },
    rowGap: hero.gap,
    /*
     * One viewport tall, or less when the board is limited by the column's width: then the hero
     * ends under the actions instead of leaving an empty band.
     */
    minHeight: {
      default: `min(100dvh, calc(${hero.inset} + ${hero.inset} + ${hero.gap} + ${hero.gap} + ${INTRO} + ${FOOTER} + ${BOARD_FROM_WIDTH}))`,
      // Side by side: one viewport tall, or less when the page's width limits the board.
      [breakpoints.shortLandscape]: `max(calc(${hero.inset} + ${hero.inset} + ${FOOTER} + ${hero.gap} + ${layout.boardMin}), min(100dvh, calc(${hero.inset} + ${hero.inset} + ${FOOTER} + ${hero.gap} + ${SIDE_STAGE_FROM_WIDTH} - ${layout.meter} - ${space.xs})))`,
    },
  },
  intro: {
    gap: hero.gap,
    alignSelf: 'start',
    display: 'flex',
    flexDirection: 'column',
  },
  introText: {
    fontSize: {
      default: text.body,
      [breakpoints.short]: text.ui,
    },
  },
  links: {
    gap: space.lg,
    alignItems: 'center',
    alignSelf: 'start',
    display: 'flex',
    // Wraps when a short landscape screen squeezes the intro below its usual width.
    flexWrap: 'wrap',
    rowGap: space.xs,
  },
  stageArea: {
    // Size container: the board reads the free width and height as cqw/cqh.
    containerType: 'size',
    /*
     * Side by side, as wide as the tallest board that fits plus the meter, but never so wide that
     * the intro beside it gets narrower than `layout.introMin`, and never narrower than a
     * `layout.boardMin` board: on the shortest screens the intro gives way and the page scrolls.
     */
    width: {
      default: 'auto',
      [breakpoints.shortLandscape]: `max(calc(${layout.boardMin} + ${layout.meter} + ${space.xs}), min(calc(100dvh - ${hero.inset} - ${hero.inset} - ${FOOTER} - ${hero.gap} + ${layout.meter} + ${space.xs}), calc(${SIDE_STAGE_FROM_WIDTH})))`,
    },
  },
  stageColumn: {
    gap: hero.gap,
    display: 'flex',
    flexDirection: 'column',
    width: 'fit-content',
  },
  stage: {
    gap: space.xs,
    display: 'flex',
    height: `min(100cqh - ${FOOTER} - ${hero.gap}, 100cqw - ${layout.meter} - ${space.xs})`,
  },
  board: {
    height: '100%',
    width: 'auto',
  },
  /* The status line sits on its own row above the actions, so a long message is never cut short. */
  footer: {
    gap: space.sm,
    // Contributes no width of its own, so the column is exactly as wide as meter + board.
    contain: 'inline-size',
    display: 'flex',
    flexDirection: 'column',
  },
  status: {
    margin: 0,
    overflow: 'hidden',
    color: colors.inkMuted,
    fontSize: text.ui,
    fontVariantNumeric: 'tabular-nums',
    // 24px at the default 15px: the status row of `FOOTER`.
    lineHeight: 1.6,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  ms: {
    color: colors.inkFaint,
    marginInlineStart: '0.35em',
  },
  actions: {
    gap: space.sm,
    alignSelf: 'end',
    display: 'flex',
  },
  details: {
    paddingBlockEnd: space.xxxl,
  },
  rule: {
    borderInlineStyle: 'none',
    marginBlock: space.xxl,
    borderBlockEndStyle: 'none',
    borderBlockStartColor: colors.border,
    borderBlockStartStyle: 'solid',
    borderBlockStartWidth: 1,
  },
});
