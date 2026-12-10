// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";

// The SVG icon used to wrap a 620 KB base64 JPEG of this gradient. Every
// visitor downloads it, so it must stay a real vector.
test("keeps the SVG favicon a small vector with no embedded raster", async () => {
  const svg = Bun.file(new URL("../../static/favicon/favicon.svg", import.meta.url));
  const source = await svg.text();
  expect(svg.size).toBeLessThan(2048);
  expect(source).not.toContain("<image");
  expect(source).not.toContain("base64");
  expect(source).toContain('viewBox="0 0 100 100"');
});
