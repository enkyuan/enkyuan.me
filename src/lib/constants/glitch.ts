/*
 * Timing for the glitch entrance (see glitch-text.svelte). Everything here is a
 * pure function of the text, so the prerendered HTML and the hydrating client
 * produce identical markup: Svelte adopts the server nodes instead of
 * re-rendering them, and the CSS animations that started at first paint keep
 * their clock. No Math.random, no Date, no layout reads.
 */
export type GlitchUnit = "letter" | "word";

/** Delay between consecutive units: letters sweep fast, words a little slower. */
export const GLITCH_STEP_MS: Record<GlitchUnit, number> = { letter: 1.8, word: 9 };
/** Long paragraphs compress their step so no block sweeps for longer than this. */
export const GLITCH_MAX_SWEEP_MS = 240;
/** Per-unit randomness, so a line flickers instead of wiping left to right. */
export const GLITCH_JITTER_MS = 30;
/** Hue walk per unit; 11° gives a full rainbow every ~33 units. */
export const GLITCH_HUE_STEP = 11;

export type GlitchPiece = { text: string; delay: number; hue: number };
export type GlitchPart = { kind: "space"; text: string } | { kind: "word"; pieces: GlitchPiece[] };

/** Golden-ratio multiplicative hash: a stable 0–1 value per index. */
export function glitchJitter(index: number) {
  return (Math.imul(index + 1, 0x9e3779b1) >>> 0) / 0x100000000;
}

function unitCount(text: string, unit: GlitchUnit) {
  const words = text.split(/\s+/).filter(Boolean);
  return unit === "word" ? words.length : words.reduce((sum, word) => sum + [...word].length, 0);
}

/**
 * Split text into words and timed pieces (letters or whole words).
 * `offset` continues the sweep of a preceding sibling (text before a link),
 * and `total` is the unit count of the whole block so both share one step.
 */
export function glitchParts(
  text: string,
  {
    unit = "letter",
    offset = 0,
    total,
  }: { unit?: GlitchUnit; offset?: number; total?: number } = {},
): GlitchPart[] {
  const units = Math.max(total ?? offset + unitCount(text, unit), 1);
  const step = Math.min(GLITCH_STEP_MS[unit], GLITCH_MAX_SWEEP_MS / units);
  let index = offset;

  const piece = (value: string): GlitchPiece => {
    const position = index++;
    return {
      text: value,
      delay: Math.round(position * step + glitchJitter(position) * GLITCH_JITTER_MS),
      hue: (position * GLITCH_HUE_STEP) % 360,
    };
  };

  return text
    .split(/(\s+)/)
    .filter(Boolean)
    .map(
      (part): GlitchPart =>
        part.trim()
          ? { kind: "word", pieces: unit === "word" ? [piece(part)] : [...part].map(piece) }
          : { kind: "space", text: part },
    );
}

/** Units in a string, for passing `offset`/`total` across sibling GlitchTexts. */
export function glitchUnits(text: string, unit: GlitchUnit = "letter") {
  return unitCount(text, unit);
}
