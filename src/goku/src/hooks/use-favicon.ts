import { useEffect, useMemo } from 'react';
import { boardIcon } from '@/lib/board-icon';
import type { GameState } from '@/lib/game/types';

/**
 * Draws the game in progress as the tab's favicon, one update per move. Browsers that read SVG
 * icons (Chrome, Edge, Firefox) show it live; the rest keep the static PNGs in `public/favicon`.
 * Pausing the game pauses the icon.
 */
export function useFavicon(state: GameState) {
  const href = useMemo(
    () => `data:image/svg+xml,${encodeURIComponent(boardIcon(state.board, state.size))}`,
    [state.board, state.size],
  );

  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
    if (link) link.href = href;
  }, [href]);
}
