// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";

const page = await Bun.file(new URL("../../src/routes/+page.svelte", import.meta.url)).text();
const pageStyles = await Bun.file(new URL("../../src/lib/styles/page.css", import.meta.url)).text();

test("renders the Ndot Hanzi name inline in the header", () => {
  expect(page).not.toContain("HanziName");
  expect(page).toContain(
    '<span class="hanzi-name" aria-hidden="true"><GlitchText text="袁恩康" animate={false} hover /></span>',
  );
  expect(pageStyles).toContain("Ndot 77 JP Extended Name");
  expect(pageStyles).toContain("/fonts/ndot-77-jp-extended/name.woff2");
  expect(pageStyles).toContain("font-size: 1.125rem");
  expect(pageStyles).toContain("transform: translateY(1px)");
});

test("uses a deterministic rounded face for the Timeline and Work tabs", () => {
  expect(page).toContain('{ id: "timeline", label: "Timeline" }');
  expect(page).toContain('{ id: "work", label: "Work" }');
  expect(pageStyles).toContain('font-family: "Portfolio Rounded";');
  expect(pageStyles).toContain("/fonts/nunito/regular-latin.woff2");
  expect(pageStyles).toContain(
    'font-family: ".SF NS Rounded", "SF Pro Rounded", "Portfolio Rounded", sans-serif;',
  );
  expect(pageStyles).not.toContain("font-family: ui-rounded;");
});

test("glitches the secondary tabs in after the name, Work after Timeline", () => {
  expect(page).toContain("<GlitchText text={tab.label} offset={tabGlitchOffset(index)} />");
  expect(pageStyles).toContain("--glitch-start: 180ms;");
  expect(pageStyles).toContain(".secondary-tab:nth-child(3) {\n  --glitch-start: 250ms;");
  expect(page).not.toContain("secondary-tab-enter");
});

test("removes the Connect section without leaving stale route styles", () => {
  expect(page).not.toContain('<p class="entry-date">Connect</p>');
  expect(page).not.toContain("$lib/constants/socials");
  expect(page).not.toContain("social-links");
  expect(page).not.toContain("LiveClock");
});

test("staggers Timeline and Work content without animating keyboard navigation", () => {
  expect(page).not.toContain("PortfolioPanel");
  expect(page).toContain('import "$lib/styles/page.css";');
  expect(page).toContain('activeTab === "timeline" ? timelineEntries');
  expect(page).toContain('activeTab === "work" ? workEntries : []');
  expect(page).toContain(
    "{#each activeEntries as entry, entryIndex (`${activeTab}-${entryIndex}`)}",
  );
  expect(page).toContain("class:animate-content={animateContent}");
  expect(page).toContain("animateContent = firstVisit");
  expect(page).toContain("function staggerDelay(entryIndex: number, itemIndex: number)");
  expect(page).toContain("Math.min(entryIndex * 55, 180) + itemIndex * 28");
  expect(pageStyles).toContain("--glitch-start: var(--stagger-delay, 0ms);");
  expect(pageStyles).not.toContain("content-enter");
  expect(page).toContain("<GlitchText text={entry.dates} animate={animateContent} />");
  expect(page).toContain(
    '<GlitchText text={entry.description} unit="word" animate={animateContent} />',
  );
  // A link continues its sentence's sweep instead of restarting it.
  expect(page).toContain("offset={textUnits}");
  expect(page).toContain(
    'total={textUnits + (linked ? glitchUnits(linked.link_text, "word") : 0)}',
  );
});

test("renders the current-location map in the name tab", () => {
  expect(page).toContain('import Map from "$lib/components/map.svelte";');
  expect(page).toContain("<Map animate={animateNamePanel} />");
  expect(page).toContain("animateNamePanel = false;");
  expect(page).toContain('hidden={activeTab !== "name"}');
  expect(page).not.toContain("location-map.svelte");
});

test("places the introduction directly after the map", () => {
  expect(page).toContain('import About from "$lib/components/about.svelte";');
  expect(page).toContain(
    "<Map animate={animateNamePanel} />\n\t\t\t<About animate={animateNamePanel} />",
  );
});

test("uses project-specific hover colors without hover underlines", () => {
  expect(page).toContain("data-project={entry.title}");
  expect(pageStyles).toContain("--link-hover: var(--color-vermilion);");
  expect(pageStyles).toContain('.entry-link[data-project="Kaze"]');
  expect(pageStyles).toContain("--link-hover: var(--color-indigo-600);");
  const hover = pageStyles.match(/\.entry-link:hover\s*\{([^}]+)\}/)?.[1];
  expect(hover).toContain("text-decoration: none;");
});
