<script lang="ts">
	import { glitchParts, type GlitchUnit } from "$lib/constants/glitch";
	import "$lib/styles/glitch.css";

	/*
	 * Glitch text. Each piece (letter or word) carries a stable delay and hue;
	 * the animations themselves live in glitch.css:
	 * - `animate`: the entrance. Runs from the prerendered HTML before any JS
	 *   loads; the markup is deterministic, so hydration adopts it without
	 *   restarting it. The parent sets the block's start with `--glitch-start`.
	 * - `hover`: a colour-only flicker replayed whenever the enclosing link or
	 *   button is hovered.
	 */
	let {
		text,
		animate = true,
		hover = false,
		unit = "letter",
		offset = 0,
		total,
	}: {
		text: string;
		animate?: boolean;
		hover?: boolean;
		unit?: GlitchUnit;
		offset?: number;
		total?: number;
	} = $props();

	const parts = $derived(glitchParts(text, { unit, offset, total }));
</script>

<span class="glitch-sr">{text}</span><span class="glitch" class:glitch-load={animate} aria-hidden="true">
	{#each parts as part}
		{#if part.kind === "space"}{part.text}{:else}<span class="glitch-word">
				{#each part.pieces as piece}
					<span
						class="glitch-piece"
						class:glitch-hover={hover}
						style={`--glitch-delay:${piece.delay}ms;--glitch-hue:${piece.hue}deg`}>{piece.text}</span>
				{/each}
			</span>{/if}
	{/each}
</span>
