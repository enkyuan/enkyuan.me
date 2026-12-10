<script lang="ts">
	import { page } from "$app/state";
	import { goto } from "$app/navigation";
	import { onMount } from "svelte";
	import Button from "$lib/components/ui/button.svelte";
	import "$lib/styles/error.css";
	import { DOT_PATTERNS, CHAR_W, CHAR_H } from "$lib/utils/digits";

	const CHAR_GAP = 0;

	function computeKern(left: string, right: string): number {
		const lp = DOT_PATTERNS[left] ?? DOT_PATTERNS["0"];
		const rp = DOT_PATTERNS[right] ?? DOT_PATTERNS["0"];
		let minGap = CHAR_W;
		for (let r = 0; r < CHAR_H; r++) {
			let rightmost = -1;
			for (let c = CHAR_W - 1; c >= 0; c--) {
				if (lp[r]?.[c] === 1) {
					rightmost = c;
					break;
				}
			}
			let leftmost = CHAR_W;
			for (let c = 0; c < CHAR_W; c++) {
				if (rp[r]?.[c] === 1) {
					leftmost = c;
					break;
				}
			}
			if (rightmost === -1 || leftmost === CHAR_W) continue;
			const gap = CHAR_W - 1 - rightmost + leftmost;
			if (gap < minGap) minGap = gap;
		}
		return Math.max(0, minGap);
	}

	const ERROR_CODES: Record<number, string> = {
		400: "Bad Request",
		401: "Unauthorized",
		403: "Forbidden",
		404: "Not Found",
		405: "Method Not Allowed",
		408: "Request Timeout",
		409: "Conflict",
		410: "Gone",
		418: "I'm a Teapot",
		422: "Unprocessable Entity",
		429: "Too Many Requests",
		500: "Internal Server Error",
		502: "Bad Gateway",
		503: "Service Unavailable",
		504: "Gateway Timeout",
	};

	let status = $derived(page.status);
	let digits = $derived(String(status).split(""));
	let errorMessage = $derived(
		page.error?.message || ERROR_CODES[status] || "Unknown Error",
	);

	let fieldEl: HTMLDivElement | undefined = $state();
	let gridCols = $state(0);
	let ready = $state(false);
	const gridRows = CHAR_H + 2;

	let kerns = $derived.by(() => {
		const k: number[] = [];
		for (let i = 0; i < digits.length - 1; i++) {
			k.push(computeKern(digits[i], digits[i + 1]));
		}
		return k;
	});

	function getCodeWidth(): number {
		let w = digits.length * CHAR_W + (digits.length - 1) * CHAR_GAP;
		for (const k of kerns) w -= k;
		return w;
	}

	function isFilledAt(row: number, colInCode: number): boolean {
		let x = colInCode;
		for (let d = 0; d < digits.length; d++) {
			if (x < CHAR_W) {
				const pattern = DOT_PATTERNS[digits[d]] ?? DOT_PATTERNS["0"];
				return pattern[row]?.[x] === 1;
			}
			x -= CHAR_W;
			if (d < digits.length - 1) {
				const gap = CHAR_GAP - kerns[d];
				if (gap > 0 && x < gap) return false;
				x -= gap;
			}
		}
		return false;
	}

	function measureGrid() {
		if (!fieldEl) return;
		const style = getComputedStyle(fieldEl);
		const dotSize = parseFloat(style.getPropertyValue("--dot-size")) || 12;
		const dotGap = parseFloat(style.getPropertyValue("--dot-gap")) || 8;
		const paddingX =
			parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
		const availW = fieldEl.clientWidth - paddingX;
		gridCols = Math.floor((availW + dotGap) / (dotSize + dotGap));
	}

	let fontsReady = $state(false);

	onMount(() => {
		measureGrid();
		ready = true;
		const ro = new ResizeObserver(() => measureGrid());
		if (fieldEl) ro.observe(fieldEl);

		if (typeof document !== "undefined" && document.fonts) {
			document.fonts.ready.then(() => {
				fontsReady = true;
			});
		} else {
			fontsReady = true;
		}

		return () => ro.disconnect();
	});

	let codeWidth = $derived(getCodeWidth());
	let spacingBetween = $derived(Math.max(10, Math.floor(gridCols * 0.32)));
	let repeatUnit = $derived(codeWidth + spacingBetween);

	let charRowOffset = 1;

	let repeatsInTrack = $derived(
		repeatUnit > 0 ? Math.ceil(gridCols / repeatUnit) + 1 : 0,
	);
	let totalCols = $derived(repeatsInTrack * repeatUnit);

	let carvedMap = $derived.by(() => {
		if (gridCols === 0 || repeatUnit === 0) return [];
		const emptyRow = Array.from({ length: totalCols }, () => false);

		const unitTemplates: boolean[][] = [];
		for (let charRow = 0; charRow < CHAR_H; charRow++) {
			const unit: boolean[] = [];
			for (let c = 0; c < repeatUnit; c++) {
				unit.push(c < codeWidth && isFilledAt(charRow, c));
			}
			unitTemplates.push(unit);
		}

		const rows: boolean[][] = [];
		for (let r = 0; r < gridRows; r++) {
			const charRow = r - charRowOffset;
			if (charRow < 0 || charRow >= CHAR_H) {
				rows.push(emptyRow);
				continue;
			}
			const unit = unitTemplates[charRow];
			const row = Array.from(
				{ length: totalCols },
				(_, column) => unit[column % repeatUnit],
			);
			rows.push(row);
		}
		return rows;
	});
</script>

<div class="error-container">
	<div class="error-content" class:visible={fontsReady}>
		<h1 class="error-label">{errorMessage}</h1>
		<Button onclick={() => goto("/")}>Return home</Button>
	</div>

	<div class="dot-field" class:visible={ready} bind:this={fieldEl}>
		{#if gridCols > 0 && carvedMap.length > 0}
			<div class="dot-viewport">
				<div
					class="dot-scroll-track"
					style="animation-duration: {Math.max(
						12,
						repeatUnit * 0.3,
					)}s; --shift: -{(1 / repeatsInTrack) * 100}%"
				>
					{#each carvedMap as row}
						<div class="dot-row">
							{#each row as carved}
								<span class="dot" class:carved></span>
							{/each}
						</div>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</div>
