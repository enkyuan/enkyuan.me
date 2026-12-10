# Interface and motion review

Mode: full for the changed location, flag, badge, palette and shimmer surfaces.
Svelte 5 with existing plain CSS and native WAAPI; no new motion library.

## Continuous corners

Badges (including loading/error status surfaces) and reusable buttons use the community `figma-squircle` utility with 60% corner smoothing. Badge radius is 18px; button radii are 10/14/16px by size. The SVG surface resizes with its parent without clipping text, shadows, or focus. The focus contour shares the parent center and expands its radius by the same 3px as its outward inset. Non-JavaScript rendering retains a rounded-rectangle fallback. Dot-matrix flags and circular activity indicators retain their semantic geometry.

Location errors have a separate circular close control at the toast's top-right corner. Its 22px desktop surface contains a 12px SVG icon and appears on hover or keyboard focus without blurring the retry message. Touch devices keep a visible 44px control; 40px of right padding keeps it clear of the error title.

Portfolio tabs retain a compact 28px visible height with 6px of horizontal padding. Invisible vertical extensions provide 40px desktop and 44px touch hit heights. The labels stay aligned with the page content, and all tabs use the shared cobalt focus outline with a 3px offset.

Chromium checks covered mobile error and located states, resizing, and the error-page button. Measured surface/parent center differences were zero on both axes; the mobile badge retained its 24px bottom gap. Keyboard focus uses the matching SVG contour. Native Safari/Firefox remain unverified.

| Category    | Evidence inspected                         | Result                                                                     |
| ----------- | ------------------------------------------ | -------------------------------------------------------------------------- |
| Typography  | Page, map and about styles                 | Stable coordinate numerals; readable contrast                              |
| Surfaces    | Badge styles and supplied reference        | Black badge, white/neutral dominance, restrained blue accents              |
| Animations  | Location hook, map, about and entry styles | Shorter marker entrance, no badge overshoot, reduced-motion rules retained |
| Icons       | Flags and shared circular dot field        | Same-origin SVGs; semantic flag colors retained                            |
| Performance | Animation properties and dependencies      | No spring dependency; simpler pill snapshots                               |

| Severity | Location                 | Before                                | After                                        | Why                                                               |
| -------- | ------------------------ | ------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------- |
| Medium   | src/lib/styles/about.css | Blue employer shimmer                 | E20074-anchored magenta shimmer              | Preserve the employer's identity with a subtle constant-hue sweep |
| Medium   | src/lib/styles/badge.css | Saturated blue surface and hover      | Reference black and neutral-black hover      | Keep blue within the accent budget                                |
| Low      | src/lib/styles/map.css   | 420ms marker drop                     | 280ms marker drop                            | Avoid making location feedback feel delayed                       |
| Low      | src/lib/styles/map.css   | Pill overshoot, blur and ease-in exit | Small scale/opacity transition with ease-out | Calm, brief state feedback without a bounce or paint-heavy blur   |
| Low      | src/lib/styles/badge.css | 160ms press                           | 100ms press, 160ms release                   | Immediate tactile feedback, interruptible CSS transition          |
| Low      | src/lib/styles/map.css   | Proportional coordinate numerals      | Tabular numerals                             | Prevent changing numbers from shifting the readout                |

| Location       | Candidate                            | Rejected because                                                                 |
| -------------- | ------------------------------------ | -------------------------------------------------------------------------------- |
| Location badge | Add a spring library                 | No drag or momentum interaction needs one                                        |
| About shimmer  | Remove the shimmer                   | User explicitly wants it retained; bounded chroma/lightness preserves legibility |
| Page surfaces  | Spread blue across large backgrounds | Would overpower the 60–30–10 hierarchy and the user's black badge choice         |

Verification: Bun palette tests calculate gamut and contrast at every shimmer sample.
Runtime browser evidence and slow-motion inspection are recorded in the release QA report.
Actual Safari/Firefox and physical-device gestures are not established by Chromium or unit fixtures.

Mobile refinement: at widths up to 560px the location readout stays at the same safe-area-aware fixed bottom position as loading and error states, keeping its place name and coordinates readable instead of shrinking to the anchor-positioning area. Desktop retains the marker-adjacent callout.

## Glitch entrance and hover

Text that loads in (tab labels, the copy under the map, Timeline and Work entries) and the map's land waves glitch in, based on the per-letter effect on javii.es. Each piece cuts through two hues in hard `steps(1, end)` frames while a coloured block jumps over it. Then it settles to its own colour, with nothing filled forwards. The hanzi name, email and X links loop a hue-stepping glitch while the pointer stays on them. Timing math lives in `src/lib/constants/glitch.ts` and every animation in `src/lib/styles/glitch.css`.

- **Hydration.** All timing is a pure function of the text: no random values, dates or layout reads. The prerendered HTML and the client therefore produce identical markup, and Svelte adopts the server nodes. In a production build, 161 entrance animations started on one frame. 79 were still running when hydration finished, and none were cancelled, restarted or re-rendered.
- **Once.** The name panel enters on page load only; Timeline and Work enter on first visit. The name panel stays mounted while hidden, and un-hiding replays CSS animations, so its entrance is switched off at the first tab change.
- **Timing.** Pieces step 1.8ms (letters) or 9ms (words), with up to 30ms of hashed jitter, and a block's sweep is capped at 240ms. Blocks follow the existing 28ms content stagger. The copy under the map starts at 200ms, while the map waves (0–550ms) are still sweeping. The whole load-in ends by about 930ms.
- **Hover.** Six 60° hue steps per 720ms cycle (120ms per step, within hover-feedback speed). Lightness and chroma are fixed in OKLCH, so there are no luminance flashes. Each piece has its own phase, so neighbours cut at different moments. The element's own colour never shows while hovered.

| Category    | Evidence inspected                         | Result                                                                       |
| ----------- | ------------------------------------------ | ---------------------------------------------------------------------------- |
| Animations  | glitch.css, GlitchText, page, about, map   | Entrances run once; reduced motion skips them (map keeps its fade)           |
| Surfaces    | Contact links, tab buttons                 | 40×40px hit areas; email and X extensions never overlap (9px gap)            |
| Typography  | Split letters, screen-reader copy          | Full text read once; visible split copy aria-hidden and selectable           |
| Performance | Animated properties, prerendered HTML size | Colour, opacity and transform only; +12KB HTML (+4%); prose glitches by word |

| Location       | Candidate                                    | Rejected because                                                                           |
| -------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Hover glitch   | A transition instead of `animation` on hover | A multi-step hue loop cannot be a transition; leaving the link restores colour instantly   |
| Entry prose    | Split long paragraphs into letters           | About 2,700 animated spans on Work; word pieces keep the look at about a sixth of the cost |
| Location badge | Glitch the "Finding your spot" title         | TextMorph owns that text; splitting it would fight the morph                               |

Glitch colours flash at L 0.72, C 0.2 and sit outside sRGB at some hues; browsers gamut-map them. Not verified: Safari and Firefox (`@property` needs Safari 16.4+ and Firefox 128+; without it the hover holds one glitch colour), and slow-motion review on physical displays.
