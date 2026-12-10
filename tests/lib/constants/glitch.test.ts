// @ts-nocheck -- Bun test globals are available at runtime, outside the app's TypeScript config.
import { expect, test } from "bun:test";
import {
  GLITCH_JITTER_MS,
  GLITCH_MAX_SWEEP_MS,
  glitchJitter,
  glitchParts,
  glitchUnits,
} from "../../../src/lib/constants/glitch";

const pieces = (parts) => parts.flatMap((part) => (part.kind === "word" ? part.pieces : []));

// Hydration adopts the prerendered spans only if the client computes the same
// markup, so timing must be a pure function of the text.
test("produces identical timings on every call", () => {
  const text = "Designed and helped build a personal newsstand";
  expect(glitchParts(text)).toEqual(glitchParts(text));
  expect(glitchParts(text, { unit: "word" })).toEqual(glitchParts(text, { unit: "word" }));
  expect(glitchJitter(7)).toBe(glitchJitter(7));
});

test("keeps whitespace and every character in order", () => {
  const parts = glitchParts("Hi  there");
  const rebuilt = parts
    .map((part) =>
      part.kind === "space" ? part.text : part.pieces.map((piece) => piece.text).join(""),
    )
    .join("");
  expect(rebuilt).toBe("Hi  there");
  expect(pieces(glitchParts("one two three", { unit: "word" })).map((piece) => piece.text)).toEqual(
    ["one", "two", "three"],
  );
});

test("caps a block's sweep however long the text is", () => {
  const long = "word ".repeat(400).trim();
  for (const unit of ["letter", "word"]) {
    const delays = pieces(glitchParts(long, { unit })).map((piece) => piece.delay);
    expect(Math.max(...delays)).toBeLessThanOrEqual(GLITCH_MAX_SWEEP_MS + GLITCH_JITTER_MS);
  }
});

test("continues a sibling's sweep and hue from its offset", () => {
  const before = "Implemented a custom design system based on";
  const link = "Showtime's Universal Design System";
  const total = glitchUnits(before, "word") + glitchUnits(link, "word");
  const head = pieces(glitchParts(before, { unit: "word", total }));
  const tail = pieces(
    glitchParts(link, { unit: "word", offset: glitchUnits(before, "word"), total }),
  );
  const whole = pieces(glitchParts(`${before} ${link}`, { unit: "word" }));
  expect([...head, ...tail]).toEqual(whole);
});
