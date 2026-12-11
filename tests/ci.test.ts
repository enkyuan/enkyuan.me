// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";

const root = new URL("../", import.meta.url);
const config = Bun.YAML.parse(await Bun.file(new URL(".circleci/config.yml", root)).text());
const manifest = await Bun.file(new URL("package.json", root)).json();
const commands = (job) =>
  config.jobs[job].steps.flatMap((step) => (step.run ? [step.run.command ?? step.run] : []));

test("runs every pre-ship check from AGENTS.md on each push", () => {
  const verify = commands("verify");
  for (const script of ["bun run lint", "bun run check:format", "bun run check", "bun test"]) {
    expect(verify).toContain(script);
  }
  expect(commands("build")).toContain("bun run build");
  expect(config.workflows.ci.jobs).toContain("verify");
  expect(config.workflows.ci.jobs).toContain("build");
});

test("deploys only from main, after verify and build pass, without force-pushing", () => {
  const deploy = config.workflows.ci.jobs.find((job) => job.deploy)?.deploy;
  expect(deploy.requires).toEqual(["verify", "build"]);
  expect(deploy.filters.branches.only).toBe("main");
  const script = commands("deploy").join("\n");
  expect(script).toContain("git push --quiet origin gh-pages");
  expect(script).not.toMatch(/push[^\n]*(--force|-f\b)/);
});

test("pins one Bun version for CI and local installs", () => {
  expect(manifest.packageManager).toBe(`bun@${config.executors.bun.environment.BUN_VERSION}`);
  const install = config.commands["install-deps"].steps.find((step) => step.run).run.command;
  expect(install).toBe("bun install --frozen-lockfile");
});

test("ships what branch-based GitHub Pages needs in the build output", async () => {
  // CNAME keeps the custom domain; .nojekyll stops Jekyll dropping SvelteKit's _app/.
  expect((await Bun.file(new URL("static/CNAME", root)).text()).trim()).toBe("enkyuan.me");
  expect(await Bun.file(new URL("static/.nojekyll", root)).exists()).toBe(true);
  expect(await Bun.file(new URL(".github/workflows/deploy.yml", root)).exists()).toBe(false);
  expect(await Bun.file(new URL(".github/workflows/ci.yml", root)).exists()).toBe(false);
});

test("checks Goku on every push and deploys it from main to its own Pages repository", () => {
  expect(commands("goku")).toContain(
    "bun run lint && bun run typecheck && bun run test && bun run build",
  );
  const deploy = config.workflows.ci.jobs.find((job) => job["deploy-goku"])?.["deploy-goku"];
  expect(deploy.requires).toEqual(["goku"]);
  expect(deploy.filters.branches.only).toBe("main");
  const script = commands("deploy-goku").join("\n");
  expect(script).toContain("git@github.com:enkyuan/goku.git");
  expect(script).toContain("git push --quiet origin gh-pages");
  expect(script).not.toMatch(/push[^\n]*(--force|-f\b)/);
});

test("serves Goku at its subdomain", async () => {
  expect((await Bun.file(new URL("src/goku/public/CNAME", root)).text()).trim()).toBe(
    "goku.enkyuan.me",
  );
});
