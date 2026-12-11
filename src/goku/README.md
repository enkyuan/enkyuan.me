# goku

A small Go player that runs entirely in the browser. You can watch it play itself, play Black against it, or run batches of self-play rollouts. Built for ENGR 130 Project 4.

Stack: bun, React 19, Vite, StyleX, Base UI, torph, Inter and Zodiak. Colours are OKLCH tokens.

## Run

```
bun install
bun run dev        # http://localhost:5173
bun run test       # engine + self-play tests (Vitest)
bun run lint       # filename check + ESLint (StyleX rules)
bun run build
```

In dev, the Agentation toolbar (bottom-right) lets you click elements and copy notes for a coding agent.

## Layout

```
goku/
├── AGENTS.md                  invariants: read before changing code
├── CLAUDE.md                  points to AGENTS.md
├── README.md
├── index.html
├── package.json
├── bun.lock
├── tsconfig.json
├── vite.config.ts             StyleX (before React), @/ alias, Vitest (tests/**)
├── eslint.config.js           @stylexjs/eslint-plugin rules
├── scripts/
│   └── check-names.mjs        kebab-case, at most two words; tests only in tests/
├── src/
│   ├── main.tsx               entry: Inter, reset CSS, StyleX dev runtime, Agentation (dev only)
│   ├── index.css              global reset, root font smoothing
│   ├── vite-env.d.ts
│   ├── app/                   the page and its sections
│   │   ├── app.tsx            hero, stats, rules
│   │   └── rollouts.tsx       self-play rollouts with pager
│   ├── components/            presentational, props in, JSX out
│   │   ├── controls/          Base UI wrappers
│   │   │   ├── button.tsx
│   │   │   └── select.tsx
│   │   ├── data/
│   │   │   ├── meter.tsx      win estimate (Base UI Meter)
│   │   │   ├── stats.tsx
│   │   │   └── table.tsx
│   │   ├── text/
│   │   │   ├── title.tsx      page h1 (Zodiak)
│   │   │   ├── heading.tsx    section h2
│   │   │   ├── paragraph.tsx
│   │   │   ├── link.tsx       inline link, optional brand mark
│   │   │   └── morph.tsx      torph TextMorph: one preset per kind of text
│   │   ├── go-board.tsx
│   │   ├── million-logo.tsx   Million's mark (from SVGL) for the intro link
│   │   └── reveal.tsx         staggered one-time entrance
│   ├── hooks/
│   │   ├── use-game.ts        watch/play loop, status line
│   │   └── use-height.ts      measures the hero intro for the layout
│   ├── config/
│   │   └── site.ts            external links
│   ├── lib/                   framework-free code
│   │   ├── game/              rules of Go
│   │   │   ├── types.ts
│   │   │   ├── rules.ts       play, pass, captures, suicide, superko
│   │   │   ├── scoring.ts     area scoring
│   │   │   └── coords.ts      index ↔ "F2"
│   │   ├── player/            the Goku player
│   │   │   ├── goku.ts        move scoring, sampling, win estimate
│   │   │   ├── self-play.ts
│   │   │   └── rng.ts         seeded RNG
│   │   └── state-class.ts     Base UI state → StyleX className
│   └── theme/                 StyleX tokens
│       ├── colors.stylex.ts   OKLCH palette (defineVars)
│       └── tokens.stylex.ts   space, radius, type, layout, motion, breakpoints (defineConsts); hero spacing (defineVars)
└── tests/                     Vitest, mirroring src/
    ├── helpers/
    │   └── replay.ts          plays labelled moves for game tests
    └── lib/
        ├── game/
        │   ├── coords.test.ts
        │   ├── rules.test.ts
        │   └── scoring.test.ts
        └── player/
            └── self-play.test.ts
```

Before deploying, set `SOURCE_URL` in `src/config/site.ts` to this repository's public URL.
