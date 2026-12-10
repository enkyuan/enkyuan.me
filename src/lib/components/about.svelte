<script lang="ts">
	/*
	 * Glitches in under the map at page load, line by line (--glitch-start in
	 * about.css). Prose sweeps by word, short labels by letter; a highlight or
	 * link continues its line's sweep via `offset`.
	 */
	import GlitchText from "$lib/components/ui/glitch-text.svelte";
	import { about } from "$lib/constants/about";
	import { glitchUnits } from "$lib/constants/glitch";
	import "$lib/styles/about.css";

	let { animate = true }: { animate?: boolean } = $props();
</script>

<section class="about" aria-labelledby="about-title">
	<p class="map-note"><GlitchText {animate} text={about.mapNote} unit="word" /></p>

	<div class="about-copy">
		<h2 id="about-title"><GlitchText {animate} text={about.heading} /></h2>
		<p class="role-copy">
			<GlitchText
				{animate}
				text={about.rolePrefix}
				unit="word"
				total={glitchUnits(about.rolePrefix, "word") + 1}
			/>
			<span class="role-highlight"
				><GlitchText
					{animate}
					text={about.role}
					unit="word"
					offset={glitchUnits(about.rolePrefix, "word")}
				/></span
			>
		</p>
		{#if about.contacts.email && about.contacts.x}
			<!-- glitch-load lets the X icon enter (and keep its entrance on hover) like text. -->
			<p class="contact-copy" class:glitch-load={animate}>
				<GlitchText
					{animate}
					text={about.contactPrefix}
					unit="word"
					total={glitchUnits(about.contactPrefix, "word") + 1}
				/>
				<a href={about.contacts.email.href} aria-label="Email Enkang"
					><GlitchText
						{animate}
						text="email"
						hover
						offset={glitchUnits(about.contactPrefix, "word")}
					/></a
				>
				<span class="contact-separator" aria-hidden="true">/</span>
				<a
					class="social-icon"
					href={about.contacts.x.href}
					target="_blank"
					rel="noreferrer"
					aria-label="Enkang on X"
				>
					<!-- One piece: enters after "email" and flickers on hover like its letters. -->
					<svg
						class="glitch-piece glitch-hover"
						style="--glitch-hue: 220deg; --glitch-delay: 60ms"
						viewBox="0 0 24 24"
						aria-hidden="true"
						focusable="false"
					>
						<path
							d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
						/>
					</svg>
				</a>
			</p>
		{/if}
	</div>
</section>
