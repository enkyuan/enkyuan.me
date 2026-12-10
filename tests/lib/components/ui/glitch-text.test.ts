// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";

const component = await Bun.file(
  new URL("../../../../src/lib/components/ui/glitch-text.svelte", import.meta.url),
).text();
const styles = await Bun.file(
  new URL("../../../../src/lib/styles/glitch.css", import.meta.url),
).text();

test("keeps its styles in the shared glitch stylesheet", () => {
  expect(component).toContain('import "$lib/styles/glitch.css";');
  expect(component).not.toContain("<style>");
});

test("reads the full text to assistive tech and hides the split copy", () => {
  expect(component).toContain('<span class="glitch-sr">{text}</span>');
  expect(component).toContain('class:glitch-load={animate} aria-hidden="true"');
  expect(styles).toContain("user-select: none;");
});

test("plays the entrance only with motion allowed and never fills forwards", () => {
  expect(styles).toContain("@media (prefers-reduced-motion: no-preference) {\n  /* Entrance");
  expect(styles).toContain("calc(var(--glitch-start, 0ms) + var(--glitch-delay, 0ms)) backwards;");
  expect(styles).not.toContain("forwards;");
});

test("replays the hover glitch for pointers only, and never under reduced motion", () => {
  expect(styles).toContain(
    "@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  expect(styles).toContain(":is(a, button):hover .glitch-hover");
  // Loops continuously in hard hue steps, each piece on its own phase, and never
  // rests on the element's own colour.
  expect(styles).toContain(
    "glitch-spin 720ms steps(6, end) calc(var(--glitch-delay, 0ms) * -7) infinite",
  );
  expect(styles).toContain("--glitch-spin: 360deg;");
  expect(styles).not.toContain("color: inherit");
  // Gradient text (the hanzi name) paints with text-fill, not color.
  expect(styles).toContain("-webkit-text-fill-color: var(--color-glitch);");
});
