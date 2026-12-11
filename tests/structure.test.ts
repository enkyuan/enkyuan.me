// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";

const projectRoot = new URL("..", import.meta.url).pathname;
/** Goku (src/goku) is a separate app with its own checks (src/goku/AGENTS.md). */
const site = (file: string) => !file.startsWith("src/goku/");
const sourceFiles = [
  ...[...new Bun.Glob("src/**/*.{css,svelte,ts}").scanSync({ cwd: projectRoot })].filter(site),
  ...new Bun.Glob("tests/**/*.{js,ts}").scanSync({ cwd: projectRoot }),
];
const authoredColorFiles = [
  ...[...new Bun.Glob("src/**/*.{css,html,svelte,ts}").scanSync({ cwd: projectRoot })].filter(site),
  "static/favicon/favicon.svg",
  "static/favicon/site.webmanifest",
];

test("keeps source files below the 400-line responsibility ceiling", async () => {
  for (const file of sourceFiles) {
    const contents = await Bun.file(`${projectRoot}/${file}`).text();
    const lineCount = contents.trimEnd().split(/\r?\n/).length;
    expect(lineCount, `${file} has ${lineCount} lines`).toBeLessThanOrEqual(400);
  }
});

test("mirrors source ownership in the test directory", async () => {
  const mirroredSuites = [
    ["src/app.html", "tests/app.test.ts"],
    ["src/routes/+page.svelte", "tests/routes/page.test.ts"],
    ["src/lib/actions/squircle.ts", "tests/lib/actions/squircle.test.ts"],
    ["src/lib/components/about.svelte", "tests/lib/components/about.test.ts"],
    ["src/lib/components/map.svelte", "tests/lib/components/map.test.ts"],
    ["src/lib/components/ui/badge.svelte", "tests/lib/components/ui/badge.test.ts"],
    ["src/lib/components/ui/flags.svelte", "tests/lib/components/ui/flags.test.ts"],
    ["src/lib/components/ui/glitch.svelte", "tests/lib/components/ui/glitch.test.ts"],
    ["src/lib/components/ui/goban.svelte", "tests/lib/components/ui/goban.test.ts"],
    ["src/lib/content/about.ts", "tests/lib/content/about.test.ts"],
    ["src/lib/content/projects.ts", "tests/lib/content/projects.test.ts"],
    ["src/lib/hooks/location.ts", "tests/lib/hooks/location.test.ts"],
    ["src/lib/utils/dots.ts", "tests/lib/utils/dots.test.ts"],
    ["src/lib/utils/geocoding.ts", "tests/lib/utils/geocoding.test.ts"],
    ["src/lib/utils/glitch.ts", "tests/lib/utils/glitch.test.ts"],
    ["src/lib/utils/map.ts", "tests/lib/utils/map.test.ts"],
  ] as const;

  for (const [sourceFile, testFile] of mirroredSuites) {
    expect(await Bun.file(`${projectRoot}/${sourceFile}`).exists(), sourceFile).toBe(true);
    expect(await Bun.file(`${projectRoot}/${testFile}`).exists(), testFile).toBe(true);
  }
});

test("names library files with one lowercase word", () => {
  for (const file of new Bun.Glob("src/lib/**/*.*").scanSync({ cwd: projectRoot })) {
    expect(file.split("/").at(-1), file).toMatch(/^[a-z]+\.(css|svelte|ts)$/);
  }
});

test("keeps every stylesheet in src/lib/styles, imported by its owner", async () => {
  for (const file of [...new Bun.Glob("src/**/*.svelte").scanSync({ cwd: projectRoot })].filter(
    site,
  )) {
    const contents = await Bun.file(`${projectRoot}/${file}`).text();
    expect(contents, file).not.toContain("<style");
  }

  const styleOwners = [
    ["src/routes/+page.svelte", "page"],
    ["src/routes/+error.svelte", "error"],
    ["src/lib/actions/squircle.ts", "squircle"],
    ["src/lib/components/about.svelte", "about"],
    ["src/lib/components/map.svelte", "map"],
    ["src/lib/components/map.svelte", "pill"],
    ["src/lib/components/ui/badge.svelte", "badge"],
    ["src/lib/components/ui/button.svelte", "button"],
    ["src/lib/components/ui/flags.svelte", "flags"],
    ["src/lib/components/ui/glitch.svelte", "glitch"],
    ["src/lib/components/ui/goban.svelte", "goban"],
  ] as const;

  for (const [file, stylesheet] of styleOwners) {
    const contents = await Bun.file(`${projectRoot}/${file}`).text();
    expect(contents, file).toContain(`import "$lib/styles/${stylesheet}.css";`);
  }
});

test("uses OKLCH for every authored literal color", async () => {
  const legacyColor = /#[\da-f]{3,8}\b|\b(?:rgb|rgba|hsl|hsla)\(/i;

  for (const file of authoredColorFiles) {
    const contents = await Bun.file(`${projectRoot}/${file}`).text();
    expect(contents, `${file} contains a non-OKLCH literal color`).not.toMatch(legacyColor);
  }
});
