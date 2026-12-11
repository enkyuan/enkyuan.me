import { useCallback, useEffect, useState } from 'react';
import { toLabel } from '@/lib/game/coords';
import { applyMove, isOver, newGame } from '@/lib/game/rules';
import { areaScore } from '@/lib/game/scoring';
import type { Color, GameState, IllegalReason, Move } from '@/lib/game/types';
import { chooseMove } from '@/lib/player/goku';

/** `watch`: Goku plays itself on a loop. `play`: the person is Black, Goku is White. */
export type Mode = 'watch' | 'play';
/** `result` ends a game; everything else is ordinary progress. */
type Status = { text: string; ms?: number; result?: boolean };

export const HUMAN: Color = 'black';
const WATCH_DELAY_MS = 650;
const REPLY_DELAY_MS = 250;
const RESTART_DELAY_MS = 2500;
const WATCHING = 'Goku is playing itself.';

const ILLEGAL: Record<IllegalReason, string> = {
  'out-of-range': 'That point is not on the board.',
  occupied: 'That point already has a stone.',
  suicide: 'That captures your own stones.',
  superko: 'That repeats a past position (ko).',
  'game-over': 'The game is over.',
};

export const colorName = (color: Color) => (color === 'black' ? 'Black' : 'White');

function describe(color: Color, move: Move, size: number): string {
  return move.kind === 'pass' ? `${colorName(color)} passed.` : `${colorName(color)} played ${toLabel(move.index, size)}.`;
}

/** The status line after `move` turned `before` into `after`: the result if it ended the game. */
function statusAfter(before: GameState, move: Move, after: GameState, ms?: number): Status {
  return isOver(after) ? { text: resultText(after), ms, result: true } : { text: describe(before.toPlay, move, before.size), ms };
}

function resultText(state: GameState): string {
  const { margin } = areaScore(state.board, state.size, state.komi);
  if (margin === 0) return 'Game over. Jigo — a draw.';
  return `Game over. ${colorName(margin > 0 ? 'black' : 'white')} wins by ${Math.abs(margin)}.`;
}

export function useGame() {
  const [mode, setMode] = useState<Mode>('watch');
  const [state, setState] = useState(() => newGame());
  const [status, setStatus] = useState<Status>({ text: WATCHING });
  /** Watch mode only: stops the self-play loop until resumed (WCAG 2.2.2). */
  const [paused, setPaused] = useState(false);

  const gokuMoves = mode === 'watch' || state.toPlay !== HUMAN;

  useEffect(() => {
    if (mode === 'watch' && paused) return;
    if (isOver(state)) {
      if (mode === 'play') return;
      const t = setTimeout(() => setState(newGame()), RESTART_DELAY_MS);
      return () => clearTimeout(t);
    }
    if (!gokuMoves) return;

    const t = setTimeout(
      () => {
        const started = performance.now();
        const move = chooseMove(state, Math.random);
        const ms = Math.round(performance.now() - started);
        const result = applyMove(state, move);
        if (!result.ok) throw new Error(`Goku chose an illegal move: ${result.reason}`);
        setState(result.state);
        setStatus(statusAfter(state, move, result.state, ms));
      },
      mode === 'watch' ? WATCH_DELAY_MS : REPLY_DELAY_MS,
    );
    return () => clearTimeout(t);
  }, [state, mode, gokuMoves, paused]);

  /** The person's move. `applyMove` decides legality; an illegal move only changes the status line. */
  const humanMove = useCallback(
    (move: Move) => {
      if (mode !== 'play' || state.toPlay !== HUMAN) return;
      const result = applyMove(state, move);
      if (!result.ok) {
        setStatus({ text: ILLEGAL[result.reason] });
        return;
      }
      setState(result.state);
      setStatus(statusAfter(state, move, result.state));
    },
    [mode, state],
  );
  const playAt = useCallback((index: number) => humanMove({ kind: 'play', index }), [humanMove]);
  const passTurn = useCallback(() => humanMove({ kind: 'pass' }), [humanMove]);

  const togglePause = useCallback(() => {
    setPaused(!paused);
    setStatus({ text: paused ? WATCHING : 'Paused.' });
  }, [paused]);

  const startPlaying = useCallback(() => {
    setMode('play');
    setPaused(false);
    setState(newGame());
    setStatus({ text: 'You are Black. Pick a point.' });
  }, []);

  const startWatching = useCallback(() => {
    setMode('watch');
    setPaused(false);
    setState(newGame());
    setStatus({ text: WATCHING });
  }, []);

  return { mode, state, status, paused, over: isOver(state), playAt, passTurn, togglePause, startPlaying, startWatching };
}
