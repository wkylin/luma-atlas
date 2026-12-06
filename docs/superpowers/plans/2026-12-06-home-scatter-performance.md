# Home Scatter Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Improve homepage scatter-scroll frame consistency toward 60 FPS without changing the chart's appearance or interactions.

**Architecture:** Keep the existing Vue, SVG, and button-based chart. Cache star properties that do not change during scrolling and pause pulse animations for groups outside the viewport; keep the existing scroll-to-progress behavior.

**Tech Stack:** Vue 3, TypeScript, SVG, CSS, Vite, agent-browser via Chrome DevTools Protocol.

**Spec:** `docs/superpowers/specs/2026-12-06-home-scatter-performance-design.md`

## Global Constraints

- Preserve star positions, scatter timing and scale, immediate line fade, star selection, keyboard access, and drag behavior.
- Keep the existing SVG and button-based chart; do not modify `ConstellationPreview.vue` or replace the renderer with Canvas.
- `SkyPage.vue` already coalesces scroll events with `requestAnimationFrame`; do not add a second throttle.
- Compare against the same 1440x900, 0-to-720px, 1.6-second scroll scenario over three warmed production-preview runs.
- Headless CDP results are local comparisons, not a guarantee of physical-display performance.

## Review Focus

1. **Scatter endpoints and reverse scrolling:** progress 0 keeps scale at 1; progress 1 keeps scale at 1.5; scrolling back restores the original position. Verify in Task 1, Step 3.
2. **Immediate line fade:** any positive scatter progress hides both line layers without a fade tail. Verify in Task 1, Step 3.
3. **Reduced-motion preference:** reduced motion disables scatter and star-pulse animation. Verify in Task 2, Step 3.
4. **Offscreen animation lifecycle:** hidden groups pause their star pulses and visible groups resume them without restarting the chart. Verify in Task 2, Step 3.
5. **Interaction and reuse:** hover, selection, keyboard navigation, blank-area drag, and the compact closing scene remain unchanged. Verify in Task 2, Step 3.

---

## File Map

- `src/atlas/components/ConstellationScene.vue` — owns star style bindings, the visible-group state, and star-pulse CSS; both tasks are limited to this component.
- `src/atlas/pages/SkyPage.vue` — leave unchanged; its existing `requestAnimationFrame` scroll coalescing is part of the behavior to preserve.
- `tests/observed-chart.mjs` — existing astronomical projection checks; no new dependency or unrelated test is required.

## Task 1: Cache Invariant Star Styles

**Files:**
- Modify: `src/atlas/components/ConstellationScene.vue`
- Test: homepage chart via `agent-browser --cdp 9222` (no browser-test framework is configured in the project)

**Interfaces:**
- Consumes: `scatterProgress?: number`, `animatedDepth?: boolean`, and the existing `groups` data.
- Produces: no public API changes; a cached per-group/per-star static style table, with `starStyle` limited to values that actually change during scrolling or depth updates.

- [ ] **Step 1: Re-run the production CDP baseline before editing**

  Build and serve the production preview, attach an isolated Chrome session over CDP, and set the viewport to 1440x900. Use a requestAnimationFrame loop to scroll from 0 to 720px over 1600ms; record frame intervals, effective FPS, and intervals over 25ms for three warmed runs.

  Run: `pnpm build`

  Run: `pnpm preview --host 127.0.0.1 --port 8802 --strictPort`

  Expected baseline: approximately 38.8-40.2 FPS and 33.4ms P95 frame interval, reproducing the current performance miss.

- [ ] **Step 2: Cache values invariant to scatter progress**

  Build the static style table when `groups` changes. Cache star color, size, pulse duration/delay, and per-star scatter direction there. Keep projected `left`/`top` and progress-dependent scatter transform values in `starStyle`; do not change the projection, scatter formula, or CSS transition duration.

- [ ] **Step 3: Validate behavior and remeasure**

  With the same production CDP session, test progress 0, partial progress, 1, and reverse scrolling; verify scale and positions return to their baseline and both line layers still become transparent as soon as progress is positive. Repeat the three-run scroll benchmark.

  Proposed gate: median FPS at least 55 and P95 frame interval at most 20ms in each run. If it is not met, report the measured result and stop before attempting the CSS/WAAPI redesign.

  Run: `pnpm build`

  Expected: build passes, the behavior checks pass, and the benchmark either meets the proposed gate or reports an explicit remaining gap.

## Task 2: Pause Star Pulses Outside the Viewport

**Files:**
- Modify: `src/atlas/components/ConstellationScene.vue`
- Test: homepage chart via `agent-browser --cdp 9222`

**Interfaces:**
- Consumes: the existing `.constellation--visible` class and `prefers-reduced-motion` behavior.
- Produces: no public API changes; CSS pauses `.constellation__shine` only for non-visible, non-focused groups after the scene enters its observing state.

- [ ] **Step 1: Confirm the offscreen animation baseline**

  In the production preview, inspect `getComputedStyle(star).animationPlayState` for a non-visible group's `.constellation__shine`; it should currently be `running`.

- [ ] **Step 2: Pause only hidden star pulses**

  Add a scoped CSS rule for non-visible groups after observation begins, excluding focused groups. Do not pause visible stars or change the `prefers-reduced-motion` rules.

- [ ] **Step 3: Validate lifecycle, interactions, and final performance**

  Scroll a group out of view and back; verify the pulse changes `running → paused → running`. Emulate reduced motion and verify the existing no-motion behavior. Recheck hover, click, keyboard selection, blank-area drag, immediate line fade, and the compact closing scene.

  Repeat the same three-run production scroll benchmark and compare it with the original 38.8-40.2 FPS baseline. Drag must remain at approximately 60 FPS with no new frame intervals over 25ms.

  Run: `pnpm build`

  Expected: all behavior checks and build pass; report the final FPS range, P95 frame interval, and any remaining gap against the proposed gate.
