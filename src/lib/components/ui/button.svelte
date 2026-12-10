<script lang="ts">
	import type { Snippet } from "svelte";
	import type { HTMLButtonAttributes } from "svelte/elements";
	import { squircle } from "$lib/actions/squircle";
	import "$lib/styles/button.css";

	let {
		children,
		type = "button",
		...rest
	}: HTMLButtonAttributes & { children: Snippet } = $props();
</script>

<button use:squircle class="btn" {type} {...rest}>
	{@render children()}
</button>
