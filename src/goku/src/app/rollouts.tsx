import * as stylex from '@stylexjs/stylex';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Button } from '@/components/controls/button';
import { Select } from '@/components/controls/select';
import { GoBoard } from '@/components/go-board';
import { Reveal } from '@/components/reveal';
import { Heading } from '@/components/text/heading';
import { Morph } from '@/components/text/morph';
import { Paragraph } from '@/components/text/paragraph';
import { newGame } from '@/lib/game/rules';
import { isRolloutCount, ROLLOUT_COUNTS, selfPlay, type GameRecord, type RolloutCount } from '@/lib/player/self-play';
import { colors } from '@/theme/colors.stylex';
import { space, text } from '@/theme/tokens.stylex';

/** Divides 1, 2, 3, 4 and 6, so every page fills whole rows at any column count. */
const PAGE_SIZE = 12;

/** Stands in for missing games on a short last page, so the grid keeps a full page's height. */
const EMPTY = newGame();

/** Yield to the browser between games so the page stays responsive. */
const nextFrame = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

function summarize(records: GameRecord[]): string {
  const black = records.filter((r) => r.winner === 'black').length;
  const white = records.filter((r) => r.winner === 'white').length;
  const drawn = records.length - black - white;
  const moves = records.reduce((sum, r) => sum + r.final.moveNumber, 0) / records.length;
  const draws = drawn > 0 ? ` · ${drawn} drawn` : '';
  return `Black won ${black} · White won ${white}${draws} · ${Math.round(moves)} moves on average.`;
}

export function Rollouts() {
  const [count, setCount] = useState<RolloutCount>(16);
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('No games yet.');
  const [page, setPage] = useState(0);
  /** Which way the last page turn went, so the range rolls the same way. */
  const [turn, setTurn] = useState<'next' | 'prev'>('next');
  const cancelled = useRef(false);
  const pager = useRef<HTMLElement>(null);
  /** The pager's distance from the viewport top when a page turn started, restored once the new page renders. */
  const pagerTop = useRef<number | null>(null);

  useEffect(() => {
    cancelled.current = false;
    return () => {
      cancelled.current = true;
    };
  }, []);

  const run = async () => {
    if (!isRolloutCount(count)) {
      setMessage(`Choose one of ${ROLLOUT_COUNTS.join(', ')} games.`);
      return;
    }
    setRunning(true);
    setRecords([]);
    setPage(0);
    const seedBase = Math.floor(Math.random() * 2 ** 31);
    const done: GameRecord[] = [];
    for (let i = 0; i < count; i++) {
      if (cancelled.current) return;
      setMessage(`Playing game ${i + 1} of ${count}…`);
      await nextFrame();
      done.push(selfPlay(seedBase + i));
      setRecords([...done]);
    }
    setMessage(summarize(done));
    setRunning(false);
  };

  // During a run the grid is sized for every game it will hold, so finished games fill reserved
  // slots and nothing below the controls moves as they arrive or when a page turns.
  const total = running ? count : records.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const first = current * PAGE_SIZE;
  const last = Math.min(first + PAGE_SIZE, total);
  const shown = records.slice(first, last);
  const slots = pages > 1 ? PAGE_SIZE : total;
  const goTo = (next: number) => {
    pagerTop.current = pager.current?.getBoundingClientRect().top ?? null;
    setTurn(next > current ? 'next' : 'prev');
    setPage(next);
  };

  // Keeps the pager under the pointer across a page turn, whatever the browser's scroll anchoring does.
  useLayoutEffect(() => {
    const before = pagerTop.current;
    pagerTop.current = null;
    const after = pager.current?.getBoundingClientRect().top;
    if (before != null && after != null && after !== before) window.scrollBy(0, after - before);
  }, [current]);

  return (
    <section aria-labelledby="rollouts" {...stylex.props(styles.section)}>
      <Heading id="rollouts">Rollouts</Heading>
      <Paragraph>Run Goku against itself. Each board samples from its move probabilities, so the games diverge.</Paragraph>
      <div {...stylex.props(styles.controls)}>
        <Select
          label="Number of games"
          options={ROLLOUT_COUNTS}
          value={count}
          onChange={setCount}
          format={(n) => `${n} games`}
          disabled={running}
        />
        <Button onClick={run} disabled={running}>
          Run rollouts
        </Button>
      </div>
      <Paragraph tone="muted" role="status">
        <Morph kind={running ? 'message' : 'outcome'} style={styles.figures}>
          {message}
        </Morph>
      </Paragraph>
      {/* Above the grid, so a short last page never moves the buttons out from under the pointer. */}
      {pages > 1 && (
        <nav ref={pager} aria-label="Rollout pages" {...stylex.props(styles.pager)}>
          <p aria-live="polite" {...stylex.props(styles.range)}>
            <Morph kind={turn === 'next' ? 'pageNext' : 'pagePrev'}>
              {`Games ${first + 1}–${last} of ${total}`}
            </Morph>
          </p>
          <div {...stylex.props(styles.pagerButtons)}>
            {/* Focusable when disabled, so focus stays put on the last page instead of falling to the body. */}
            <Button variant="quiet" onClick={() => goTo(current - 1)} disabled={current === 0} focusableWhenDisabled>
              Previous
            </Button>
            <Button
              variant="quiet"
              onClick={() => goTo(current + 1)}
              // During a run, the next page opens once its first game has finished.
              disabled={first + PAGE_SIZE >= records.length}
              focusableWhenDisabled
            >
              Next
            </Button>
          </div>
        </nav>
      )}
      {total > 0 && (
        <ol start={first + 1} {...stylex.props(styles.grid)}>
          {shown.map((r, i) => (
            <li key={r.seed} {...stylex.props(styles.game)}>
              {/* Games enter as they finish; paging back to them later shows them at once. */}
              <Reveal instant={!running} style={styles.gameInner}>
                <GoBoard state={r.final} size="thumb" label={`Rollout ${first + i + 1} final position`} />
                <span {...stylex.props(styles.caption)}>
                  #{first + i + 1} · {r.winner === 'draw' ? 'Draw' : `${r.winner === 'black' ? 'B' : 'W'}+${Math.abs(r.margin)}`}
                </span>
              </Reveal>
            </li>
          ))}
          {/* Unfinished games and a short last page keep their slots, so the page never gets shorter under the pointer. */}
          {Array.from({ length: slots - shown.length }, (_, i) => (
            <li key={`empty-${i}`} aria-hidden {...stylex.props(styles.game, styles.placeholder)}>
              <div {...stylex.props(styles.gameInner)}>
                <GoBoard state={EMPTY} size="thumb" label="" />
                <span {...stylex.props(styles.caption)}>#</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

const styles = stylex.create({
  figures: {
    fontVariantNumeric: 'tabular-nums',
  },
  section: {
    containerType: 'inline-size',
  },
  controls: {
    gap: space.xs,
    alignItems: 'center',
    display: 'flex',
    marginBlockStart: space.lg,
  },
  grid: {
    margin: 0,
    padding: 0,
    gap: space.md,
    listStyle: 'none',
    display: 'grid',
    // Follows the section's width: 2 columns, 3 from 520px, 4 from 680px. PAGE_SIZE fills each.
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      '@container (min-width: 520px) and (max-width: 679.98px)': 'repeat(3, minmax(0, 1fr))',
      '@container (min-width: 680px)': 'repeat(4, minmax(0, 1fr))',
    },
  },
  game: {
    minWidth: 0,
  },
  placeholder: {
    visibility: 'hidden',
  },
  gameInner: {
    gap: space.xs,
    display: 'flex',
    flexDirection: 'column',
  },
  pager: {
    gap: space.sm,
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBlockEnd: space.md,
  },
  range: {
    margin: 0,
    color: colors.inkMuted,
    fontSize: text.ui,
    fontVariantNumeric: 'tabular-nums',
  },
  pagerButtons: {
    gap: space.xs,
    display: 'flex',
  },
  caption: {
    color: colors.inkMuted,
    fontSize: text.label,
    fontVariantNumeric: 'tabular-nums',
  },
});
