# Home Star Scatter Performance Design

## Intent

Improve the homepage star-scatter scroll, which measured about 39 FPS in the local production preview, while preserving its current appearance and interactions.

## Goals and constraints

- Improve frame consistency toward 60 FPS under the same 1440x900, 0-to-720px, 1.6-second scroll scenario.
- Preserve star positions, scatter timing and scale, immediate line fade, star selection, keyboard access, and drag behavior.
- Keep the existing SVG and button-based chart; do not change the separate detail preview in `ConstellationPreview.vue`.
- Use the production CDP scenario as the comparison baseline; local headless results are not a guarantee of physical-display performance.

## Approaches considered

1. **Targeted SVG/Vue optimization (selected):** Keep the existing chart structure, move invariant per-star values out of the scatter update path, reduce per-frame style work to only what changes, and pause pulse animations for offscreen groups. This has the lowest behavioral and accessibility risk and can be measured incrementally.
2. **CSS/WAAPI-driven scatter:** Move more of the progress interpolation outside Vue. This may reduce framework work further but needs a compatibility fallback and careful matching of the current scroll-to-progress behavior.
3. **Canvas decoration with DOM controls:** Consolidate decorative stars and lines while retaining accessible interactive controls. This is a larger rendering and hit-testing redesign, so it is premature unless the targeted changes miss the performance goal.

## Decision

Start with approach 1. `SkyPage.vue` already coalesces scroll events with `requestAnimationFrame`; focus on the subsequent reactive style updates in `ConstellationScene.vue`, avoiding an extra throttle that could make the scatter visibly jump.

## Validation and non-goals

After approval and implementation, rerun the same three production scroll trials and compare FPS and frame intervals against the 38.8-40.2 FPS baseline. Recheck drag response, line fade, star selection, and keyboard interaction. Do not rewrite the renderer, reduce chart content, or modify detail-preview behavior in this change.
