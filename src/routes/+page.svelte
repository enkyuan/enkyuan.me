<script lang="ts">
	import { tick } from "svelte";
	import About from "$lib/components/about.svelte";
	import Map from "$lib/components/map.svelte";
	import Goban from "$lib/components/ui/goban.svelte";
	import GlitchText from "$lib/components/ui/glitch.svelte";
	import { experiences } from "$lib/content/experiences";
	import { projects } from "$lib/content/projects";
	import { glitchUnits } from "$lib/utils/glitch";
	import "$lib/styles/page.css";

	type Tab = "name" | "timeline" | "work";

	const tabs: { id: Tab; label: string }[] = [
		{ id: "name", label: "袁恩康" },
		{ id: "timeline", label: "Timeline" },
		{ id: "work", label: "Work" },
	];
	const timelineEntries = experiences.map(({ company, ...entry }) => ({ title: company, ...entry }));
	const workEntries = projects.map(({ name, ...entry }) => ({ title: name, ...entry }));

	let activeTab = $state<Tab>("name");
	let suppressTransition = $state(false);
	// Panels animate their staged entrance only the first time they're shown; revisits are instant.
	const entered = new Set<Tab>(["name"]);
	let animateContent = $state(false);
	// The name panel enters once, on page load. It stays mounted (hidden) after
	// that, so its entrance is switched off on the first tab change: un-hiding it
	// would otherwise replay the glitch.
	let animateNamePanel = $state(true);
	let tabButtons: HTMLButtonElement[] = [];
	let activeEntries = $derived(
		activeTab === "timeline" ? timelineEntries : activeTab === "work" ? workEntries : [],
	);

	// Hue keeps walking from one tab label into the next.
	function tabGlitchOffset(index: number) {
		return tabs.slice(1, index).reduce((sum, tab) => sum + glitchUnits(tab.label), 0);
	}

	function staggerDelay(entryIndex: number, itemIndex: number) {
		// Cap the per-entry base, not the total, so item order never collides on later entries.
		return Math.min(entryIndex * 55, 180) + itemIndex * 28;
	}

	async function selectTab(tab: Tab, fromKeyboard = false) {
		if (tab === activeTab) return;
		suppressTransition = fromKeyboard;
		const firstVisit = !entered.has(tab);
		entered.add(tab);
		animateContent = firstVisit;
		animateNamePanel = false;
		activeTab = tab;
		await tick();
		if (fromKeyboard) {
			requestAnimationFrame(() => {
				suppressTransition = false;
			});
		}
	}

	function handleTabKeydown(event: KeyboardEvent, index: number) {
		let nextIndex: number | undefined;
		if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
		if (event.key === "ArrowLeft") {
			nextIndex = (index - 1 + tabs.length) % tabs.length;
		}
		if (event.key === "Home") nextIndex = 0;
		if (event.key === "End") nextIndex = tabs.length - 1;
		if (nextIndex === undefined) return;

		event.preventDefault();
		void selectTab(tabs[nextIndex].id, true);
		tabButtons[nextIndex]?.focus();
	}
</script>

<div
	class:suppress-transition={suppressTransition}
	class="portfolio-shell"
>
	<div class="portfolio-frame">
		<div class="tab-list" aria-label="Portfolio" role="tablist">
			{#each tabs as tab, index}
				<button
					bind:this={tabButtons[index]}
					class:identity-tab={tab.id === "name"}
					class:secondary-tab={tab.id !== "name"}
					class:active={activeTab === tab.id}
					id={`${tab.id}-tab`}
					type="button"
					role="tab"
					aria-label={tab.label}
					aria-selected={activeTab === tab.id}
					aria-controls={`${tab.id}-panel`}
					tabindex={activeTab === tab.id ? 0 : -1}
					onclick={() => selectTab(tab.id)}
					onkeydown={(event) => handleTabKeydown(event, index)}
				>
					{#if tab.id === "name"}
						<span class="hanzi-name" aria-hidden="true"><GlitchText text="袁恩康" animate={false} hover /></span>
					{:else}
						<GlitchText text={tab.label} offset={tabGlitchOffset(index)} />
					{/if}
				</button>
			{/each}
		</div>

		<div
			id="name-panel"
			role="tabpanel"
			aria-labelledby="name-tab"
			hidden={activeTab !== "name"}
		>
			<Map animate={animateNamePanel} />
			<About animate={animateNamePanel} />
		</div>

		{#if activeTab !== "name"}
			<div
				class="tab-panel"
				class:animate-content={animateContent}
				id={`${activeTab}-panel`}
				role="tabpanel"
				aria-labelledby={`${activeTab}-tab`}
			>
				{#each activeEntries as entry, entryIndex (`${activeTab}-${entryIndex}`)}
					<article class="timeline-entry">
						<p
							class="entry-date stagger-item"
							style={`--stagger-delay: ${staggerDelay(entryIndex, 0)}ms`}
						>
							<GlitchText text={entry.dates} animate={animateContent} />
						</p>
						<div class="entry-copy">
							<h2
								class="stagger-item"
								style={`--stagger-delay: ${staggerDelay(entryIndex, 1)}ms`}
							>
								{#if "href" in entry && entry.href}
									<a class="entry-link" data-project={entry.title} href={entry.href}
										><GlitchText text={entry.title} animate={animateContent} /></a
									>
								{:else}
									<GlitchText text={entry.title} animate={animateContent} />
								{/if}
								{#if "icon" in entry && entry.icon === "goban"}<Goban />{/if}
							</h2>
							{#if entry.description}
								<p
									class="stagger-item"
									style={`--stagger-delay: ${staggerDelay(entryIndex, 2)}ms`}
								>
									<GlitchText text={entry.description} unit="word" animate={animateContent} />
								</p>
							{/if}
							{#each entry.achievements as achievement, itemIndex}
								{@const linked = "link_href" in achievement && achievement.link_href ? achievement : undefined}
								{@const textUnits = glitchUnits(achievement.text, "word")}
								<p
									class="stagger-item"
									style={`--stagger-delay: ${staggerDelay(entryIndex, itemIndex + 3)}ms`}
								>
									<GlitchText
										text={achievement.text}
										unit="word"
										animate={animateContent}
										total={textUnits + (linked ? glitchUnits(linked.link_text, "word") : 0)}
									/>
									{#if linked}
										<a class="entry-link" data-project={entry.title} href={linked.link_href}
											><GlitchText
												text={linked.link_text}
												unit="word"
												animate={animateContent}
												offset={textUnits}
											/></a
										>
									{/if}
								</p>
							{/each}
						</div>
					</article>
				{/each}
			</div>
		{/if}
	</div>
</div>
