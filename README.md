# enkyuan.me

Personal website built with SvelteKit, prerendered to static HTML.

## Development

```bash
bun install
bun run dev
```

## Checks

```bash
bun run lint
bun run check:format
bun run check
bun test
bun run build
```

## Deploy

[CircleCI](.circleci/config.yml) runs the checks and the build on every push, in parallel. On `main`, once both pass, it commits `build/` to the `gh-pages` branch, which GitHub Pages serves at the domain in [`static/CNAME`](static/CNAME). Deploys keep the branch history; nothing is force-pushed.

One-time setup, in this order:

1. **Repository.** Rename it to `enkyuan.me` on GitHub, then point your clone at it:
   `git remote set-url origin git@github.com:enkyuan/enkyuan.me.git`
2. **Deploy key.** Run `ssh-keygen -t ed25519 -f enkyuan-me-deploy -N ""`. Add `enkyuan-me-deploy.pub` under GitHub → Settings → Deploy keys, with write access. Add the private key under CircleCI → Project Settings → SSH Keys → Additional SSH Keys, with hostname `github.com`. Then delete both files locally.
3. **CircleCI.** Set up the project from the renamed repository. The first `main` build creates `gh-pages`.
4. **Pages.** In GitHub → Settings → Pages, set the source to "Deploy from a branch", `gh-pages`, `/ (root)`. Keep `enkyuan.me` as the custom domain. The site served by the old Actions deployment stays up until you switch.

### Goku (goku.enkyuan.me)

CircleCI checks and builds [`src/goku`](src/goku) on every push. On `main` it commits `src/goku/dist` to the `gh-pages` branch of `enkyuan/goku`, a second repository that exists only to serve it: GitHub Pages allows one custom domain per repository, and this one serves `enkyuan.me`. One-time setup:

1. **Repository.** Create an empty public repository `enkyuan/goku`.
2. **Deploy key.** Run `ssh-keygen -t ed25519 -f goku-deploy -N ""`. Add `goku-deploy.pub` to `enkyuan/goku` under Settings → Deploy keys, with write access. Add `base64 < goku-deploy` as the CircleCI project environment variable `GOKU_DEPLOY_KEY`. Then delete both files. Until the variable is set, the deploy job skips and says so.
3. **DNS.** Add a `CNAME` record `goku` → `enkyuan.github.io`, DNS only (not proxied), so GitHub can issue the certificate.
4. **Pages.** After the first deploy, set `enkyuan/goku` → Settings → Pages to `gh-pages`, `/ (root)`, with `goku.enkyuan.me` as the custom domain, and enforce HTTPS.

Bun is pinned to the same version in `package.json` (`packageManager`) and the CircleCI executor (`BUN_VERSION`). `tests/ci.test.ts` fails if they drift apart.

## Structure

```
src/routes/            pages: +page (home tabs), +error, +layout
src/lib/components/    page sections (about, map); ui/ holds primitives (badge, button, flags, glitch)
src/lib/content/       site copy: about, experiences, projects
src/lib/hooks/         Svelte lifecycle hooks (location)
src/lib/utils/         pure logic and data (digits, dots, geocoding, glitch, map)
src/lib/actions/       Svelte actions (squircle)
src/lib/styles/        one stylesheet per owner, named after it; colors.css holds every color
src/goku/              Goku, a separate React app deployed to goku.enkyuan.me (its own README and AGENTS.md)
tests/                 mirrors src/ (src/goku keeps its own tests)
```

Files under `src/lib` are named with one lowercase word, and no `.svelte` file has a `<style>` block (`tests/structure.test.ts` enforces both).

`src/goku` has its own `package.json`, lockfile, lint, tests and build; the site's checks skip it (`.oxlintrc.json`, `.prettierignore`, `bunfig.toml`, the TypeScript exclude in `svelte.config.js`). The site imports only Goku's engine, through the `$goku` alias (`src/goku/src/lib`), for the live board beside Goku's Work title (`ui/goban.svelte`).

Design notes: [palette and contrast](docs/palette.md), [project copy sources](docs/sources.md).
