export const projects = [
  {
    name: "Kaji",
    dates: "Present",
    href: "https://kaji.build/",
    description:
      "Built a dependency-free TypeScript library for controlling application actions requested by AI agents, automations, and API clients.",
    achievements: [
      {
        text: "Designed an execution flow that validates input, checks permissions, and obtains any required approval before running an action.",
      },
      {
        text: "Implemented request deduplication so repeated calls return or await the original result. Shared storage with atomic claims extends this protection across processes and restarts.",
      },
      {
        text: "Distinguished definite failures from uncertain outcomes, e.g., if a payment provider processes a refund but its response is lost, Kaji reports an unknown outcome so the application can investigate before retrying.",
      },
    ],
  },
  {
    name: "Kaze",
    dates: "Present",
    href: "https://github.com/hiyoriOS/kaze",
    description:
      "Designed a draft protocol for platforms to set terms for AI agent access, and built its Rust reference implementation.",
    achievements: [
      {
        text: "Defined signed offers for individual actions and delegated mandates specifying what an agent may do, where, and how much it may spend.",
      },
      {
        text: "Integrated Web Bot Auth to verify the operator behind a request, alongside checks of the agent's delegated authority.",
      },
      {
        text: "Built deterministic verification functions with caller-supplied time and keys, requiring no network access during verification. The same implementation runs as WebAssembly.",
      },
    ],
  },
  {
    name: "Goku",
    dates: "2026",
    href: "https://goku.enkyuan.me/",
    // The Work title shows Goku's live board beside it (ui/goban.svelte).
    icon: "goban",
    description:
      "A 9×9 Go player that runs in the browser: watch it play itself, or take Black against it.",
    achievements: [
      {
        text: "Wrote the rules engine in plain TypeScript, with captures, suicide, positional superko, and area scoring with komi.",
      },
      {
        text: "Built a player that scores every legal move by captures, liberties, and eyes, then samples one, so self-play games diverge while seeded rollouts replay exactly.",
      },
      {
        text: "Built the interface with React, StyleX, and Base UI, and reviewed it against WCAG 2.2 for keyboard play, focus, contrast, and reduced motion.",
      },
    ],
  },
  {
    name: "Flux",
    dates: "2026",
    description:
      "Honorable Mention at HackIllinois — a REST API for live web search, cited AI answers, clean URL extraction, and context-aware conversations.",
    achievements: [
      {
        text: "Built a FastAPI retrieval pipeline that searches and extracts content with Tavily, semantically reranks results with Cohere, and falls back cleanly to Tavily ordering when reranking is unavailable",
      },
      {
        text: "Added grounded answer synthesis with Gemini, ranked citations, and multi-turn retrieval that carries the last three queries into follow-up searches",
      },
      {
        text: "Designed eight REST endpoints spanning search, answers, contents, and paginated conversation CRUD, with bounded in-memory state, typed responses, request tracing, body-size protection, and a consistent error contract",
      },
      {
        text: "Built and refined a TanStack Start + Fumadocs documentation site with a generated OpenAPI reference, local and production API sandboxes, and SSR fixes",
      },
      {
        text: "Shipped a Next.js demo, Railway and Vercel deployment paths, an offline retrieval A/B evaluation, and benchmarks for latency, success rate, reranking, and citation coverage",
        link_text: "Flux",
        link_href: "https://github.com/vedantlbhatt/flux",
      },
    ],
  },
  {
    name: "Milo",
    dates: "2025 – 2026",
    description:
      "A low-latency voice assistant that keeps conversation immediate while longer automations run elsewhere.",
    achievements: [
      {
        text: "Streamed speech between a SwiftUI client and FastAPI over WebSockets, separating the live dialogue path from long-running TaskIQ jobs",
      },
      {
        text: "Routed transcriptions, tool results, and user updates through Redis Streams + Pub/Sub so services could work independently without making the conversation wait",
      },
      {
        text: "Built safer integrations around encrypted OAuth tokens, idempotent tool execution, and Redis-backed deduplication and retries",
      },
    ],
  },
];
