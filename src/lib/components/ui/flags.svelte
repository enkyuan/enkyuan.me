<script lang="ts">
	import {
		DOT_FIELD_DOTS,
		DOT_FIELD_RADIUS,
		DOT_FIELD_STEP,
		isCircularDotVisible,
	} from "$lib/utils/dots";
	import "$lib/styles/flags.css";

	let { countryCode, size = 34 } = $props<{ countryCode: string; size?: number }>();

	const STARS = new Set(["1-3", "1-5", "3-1", "3-3", "3-5", "5-1", "5-3", "5-5"]);
	const code = $derived(countryCode.trim().toUpperCase());
	// Vite emits same-origin SVG assets. No emoji font or third-party request
	// is needed at runtime, including on Windows without flag emoji glyphs.
	const flagAssets = import.meta.glob<string>("/node_modules/country-flag-icons/1x1/*.svg", {
		eager: true,
		query: "?url&no-inline",
		import: "default",
	});
	const source = $derived(flagAssets[`/node_modules/country-flag-icons/1x1/${code}.svg`]);
	let failedSource = $state<string>();
	const dots = DOT_FIELD_DOTS.flatMap((row) =>
		DOT_FIELD_DOTS.filter((column) => isCircularDotVisible(row, column)).map(
			(column) =>
				`<circle cx="${column * DOT_FIELD_STEP + DOT_FIELD_STEP / 2}" cy="${row * DOT_FIELD_STEP + DOT_FIELD_STEP / 2}" r="${DOT_FIELD_RADIUS}" fill="white"/>`,
		),
	).join("");
	const dotMask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34">${dots}</svg>`)}")`;

	function usColor(row: number, column: number) {
		if (row < 7 && column < 7) {
			return STARS.has(`${row}-${column}`) ? "var(--color-white)" : "var(--color-cobalt-500)";
		}
		return row % 2 === 0 ? "var(--color-crimson-700)" : "var(--color-white)";
	}
</script>

<span
	class="country-flag"
	style={`--flag-size:${size}px;--flag-mask:${dotMask}`}
	role="img"
	aria-label={source || code === "US" ? `${code} flag` : "Current location"}
>
	{#if code === "US"}
		<svg viewBox="0 0 34 34" focusable="false">
			{#each DOT_FIELD_DOTS as row}
				{#each DOT_FIELD_DOTS as column}
					{#if isCircularDotVisible(row, column)}
						<circle
							cx={column * DOT_FIELD_STEP + DOT_FIELD_STEP / 2}
							cy={row * DOT_FIELD_STEP + DOT_FIELD_STEP / 2}
							r={DOT_FIELD_RADIUS}
							fill={usColor(row, column)}
						/>
					{/if}
				{/each}
			{/each}
		</svg>
	{:else if source && failedSource !== source}
		<img
			src={source}
			alt=""
			width={size}
			height={size}
			onerror={() => {
				failedSource = source;
			}}
		/>
	{:else}
		<span class="fallback" aria-hidden="true">{(/^[A-Z]{2}$/).test(code) ? code : "?"}</span>
	{/if}
</span>
