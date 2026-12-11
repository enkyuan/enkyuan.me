import { useEffect, useMemo } from 'react';
import { boardIcon } from '@/lib/board-icon';
import type { GameState } from '@/lib/game/types';

/** Rendered size of the live icon: twice the 32px a tab shows, so it stays sharp on 2× screens. */
const ICON_PX = 64;

/**
 * Draws the game in progress as the tab's favicon, one update per move. Pausing the game pauses
 * the icon.
 *
 * Browsers differ in what they re-read, so every update does what all of them follow:
 * - The board is rasterised to a PNG, because Safari ignores SVG favicons and uses a PNG link.
 * - The icon links are replaced with one new `<link>`, because Safari only notices a favicon when
 *   a link is inserted, not when an existing link's `href` changes.
 * If rasterising fails, only the SVG link's `href` is updated, and the static PNGs stay.
 * The static icons in `index.html` show until the first board is drawn, and wherever the page
 * hasn't run.
 */
export function useFavicon(state: GameState) {
  const svg = useMemo(
    () => `data:image/svg+xml,${encodeURIComponent(boardIcon(state.board, state.size))}`,
    [state.board, state.size],
  );

  useEffect(() => {
    let current = true;
    void toPng(svg).then((png) => {
      if (!current) return;
      if (png) replaceIcons(png);
      else updateSvgIcon(svg);
    });
    return () => {
      current = false;
    };
  }, [svg]);
}

/** The SVG drawn onto a canvas as a PNG data URL, or null where the browser can't rasterise it. */
async function toPng(svg: string): Promise<string | null> {
  try {
    const image = new Image(ICON_PX, ICON_PX);
    image.src = svg;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = ICON_PX;
    canvas.height = ICON_PX;
    const context = canvas.getContext('2d');
    if (!context) return null;
    context.drawImage(image, 0, 0, ICON_PX, ICON_PX);
    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

/** Replaces every tab icon link with one PNG link. Home-screen icons are left alone. */
function replaceIcons(png: string) {
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/png';
  link.sizes.value = `${ICON_PX}x${ICON_PX}`;
  link.href = png;
  for (const old of document.head.querySelectorAll('link[rel="icon"]')) old.remove();
  document.head.append(link);
}

/**
 * Where the board can't be rasterised: updates only the SVG link, so the static PNG links stay
 * for browsers that need them, and the tab is live wherever SVG icons work.
 */
function updateSvgIcon(svg: string) {
  const link = document.head.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  if (link) link.href = svg;
}
