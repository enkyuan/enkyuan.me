// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";
import { applyMove, isOver, newGame } from "../../../../src/goku/src/lib/game/rules";
import { chooseMove } from "../../../../src/goku/src/lib/player/goku";
import { seededRng } from "../../../../src/goku/src/lib/player/rng";

const goban = await Bun.file(
  new URL("../../../../src/lib/components/ui/goban.svelte", import.meta.url),
).text();
const page = await Bun.file(new URL("../../../../src/routes/+page.svelte", import.meta.url)).text();

test("runs Goku's own engine through the $goku alias", () => {
  expect(goban).toContain('from "$goku/game/rules"');
  expect(goban).toContain('from "$goku/player/goku"');
  expect(page).toContain('{#if "icon" in entry && entry.icon === "goban"}<Goban />{/if}');
});

test("pauses on demand and stays still under reduced motion", () => {
  expect(goban).toContain("aria-pressed={paused}");
  expect(goban).toContain("if (paused || reducedMotion) return;");
  expect(goban).toContain('matchMedia("(prefers-reduced-motion: reduce)")');
  expect(goban).toContain('<svg viewBox="0 0 {game.size} {game.size}" aria-hidden="true">');
});

test("plays only legal moves, so the icon never resets mid-game on a rejected move", () => {
  const rng = seededRng(7);
  let state = newGame();
  while (!isOver(state) && state.moveNumber < 200) {
    const result = applyMove(state, chooseMove(state, rng));
    expect(result.ok).toBe(true);
    state = result.state;
  }
  expect(state.moveNumber).toBeGreaterThan(30);
});
