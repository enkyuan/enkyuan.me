<script lang="ts">
	import { onMount } from "svelte";
	import { applyMove, isOver, newGame } from "$goku/game/rules";
	import type { GameState } from "$goku/game/types";
	import { chooseMove } from "$goku/player/goku";
	import { seededRng, type Rng } from "$goku/player/rng";
	import "$lib/styles/goban.css";

	/** Slow enough to follow at icon size. */
	const MOVE_MS = 700;
	const RESTART_MS = 2500;
	/** Goku's own cap for a game that never reaches two passes. */
	const MAX_MOVES = 200;
	/** The opening position: a mid-game board, so the prerendered and reduced-motion icon reads as Go. */
	const OPENING_MOVES = 30;

	function advance(state: GameState, rng: Rng): GameState {
		const result = applyMove(state, chooseMove(state, rng));
		return result.ok ? result.state : newGame();
	}

	function opening(): GameState {
		const rng = seededRng(7);
		let state = newGame();
		for (let i = 0; i < OPENING_MOVES; i++) state = advance(state, rng);
		return state;
	}

	// Drawn at one SVG unit per CSS pixel: lines 2px apart, inset 2px from the wood's edge.
	const CELL = 2;
	const MARGIN = 2;
	/** The grid's outer corners are rounded; the wood's corners are this plus MARGIN, so they nest. */
	const GRID_RADIUS = 1;
	const start = opening();
	const SIZE = start.size;
	const GRID_SPAN = (SIZE - 1) * CELL;
	const SPAN = GRID_SPAN + 2 * MARGIN;
	/** The point at index `i`, in SVG units. */
	const at = (i: number) => ({
		cx: MARGIN + (i % SIZE) * CELL,
		cy: MARGIN + Math.floor(i / SIZE) * CELL,
	});
	/** The grid's inner lines, edge to edge, as one path. The outer lines are the rounded rect. */
	const GRID = Array.from({ length: SIZE - 2 }, (_, i) => {
		const p = MARGIN + (i + 1) * CELL;
		const [from, to] = [MARGIN, MARGIN + GRID_SPAN];
		return `M${from} ${p}H${to}M${p} ${from}V${to}`;
	}).join("");
	/** The 9×9 star points: C3, G3, E5, C7, G7. */
	const STARS = SIZE === 9 ? [20, 24, 40, 56, 60] : [];

	let game = $state.raw(start);
	let paused = $state(false);
	let reducedMotion = $state(true);

	onMount(() => {
		const query = matchMedia("(prefers-reduced-motion: reduce)");
		const sync = () => (reducedMotion = query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	});

	// Goku plays itself, one move per tick, and starts a new game a moment after one ends.
	$effect(() => {
		if (paused || reducedMotion) return;
		const ended = isOver(game) || game.moveNumber >= MAX_MOVES;
		const timer = setTimeout(
			() => (game = ended ? newGame() : advance(game, Math.random)),
			ended ? RESTART_MS : MOVE_MS,
		);
		return () => clearTimeout(timer);
	});
</script>

{#snippet board()}
	<svg viewBox="0 0 {SPAN} {SPAN}" aria-hidden="true">
		<rect class="goban-wood" width={SPAN} height={SPAN} rx={GRID_RADIUS + MARGIN} />
		<rect
			class="goban-grid"
			x={MARGIN}
			y={MARGIN}
			width={GRID_SPAN}
			height={GRID_SPAN}
			rx={GRID_RADIUS}
		/>
		<path class="goban-grid" d={GRID} />
		{#each STARS as index (index)}
			<circle class="goban-star" {...at(index)} r="0.45" />
		{/each}
		{#each game.board as point, index (index)}
			{#if point}
				<circle class="goban-{point}" {...at(index)} r="0.9" />
			{/if}
		{/each}
	</svg>
{/snippet}

<!-- Moving content needs a pause (WCAG 2.2.2), so while it plays the icon is that control. -->
{#if reducedMotion}
	<span class="goban">{@render board()}</span>
{:else}
	<button
		type="button"
		class="goban"
		aria-label="Pause Goku's game"
		aria-pressed={paused}
		onclick={() => (paused = !paused)}
	>
		{@render board()}
	</button>
{/if}
