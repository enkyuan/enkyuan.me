## Learned User Preferences

- Prefer Bun tooling in commands and docs (`bunx`, `bun run`) over `npx`/`npm run`.

## Learned Workspace Facts

- The About section includes email and X contact links; the page has no separate Connect section or live clock.
- Portfolio presentation should avoid arrow/link icon embellishments, and the works list should exclude the Ato project.
- Files under `src/lib` use one lowercase word (`flags.svelte`, `flags.css`, `utils/map.ts`); component CSS lives in `src/lib/styles/<owner>.css`, never in `<style>` blocks. See README "Structure".

## Testing

- Run the existing Bun suite with `bun test` (tests live under `tests/`).
- Run `bun run check`, `bun run lint`, `bun run check:format`, and `bun run build` before shipping.
- CircleCI (`.circleci/config.yml`) runs the same checks on every push and deploys `main` to the `gh-pages` branch; there are no GitHub Actions workflows.
- When bumping Bun, update both `packageManager` in `package.json` and `BUN_VERSION` in `.circleci/config.yml`.
