# Observed Star Chart Implementation Plan

**Goal:** Use one Shanghai observation time and a shared sky projection, document catalogue validation, and allow users to restore accurate plotted positions after visual exploration.

**Architecture:** Keep the decorative hero independent. Project the directory's selected constellation and its neighbors from catalogued coordinates into a common local sky projection for the same observer and instant. Preserve optional visual tilt and per-star offsets as a reversible layer, and restore both via an accessible control.

**Tech Stack:** Vue 3, TypeScript, existing sky math, Vite, catalogue verification scripts and local browser checks.

## Constraints and review focus

- Default to Shanghai and the time the page is opened; do not claim the projection is precise astrometry or that below-horizon stars are visible.
- Catalogue provenance and discrepancies must be documented per star; unresolved matches must be explicitly flagged.
- Restore must clear tilt and all manually displaced stars and prevent automatic visual tilt from immediately changing the restored result.
- Test real pointer dragging, reset, keyboard access, switching constellations, date/latitude handling and 390px layout.
- Retain artificial depth as a user-controlled visual mode, and clearly distinguish it from the accurate default.

## Tasks

1. Obtain an independently published star catalogue and compare every project entry with traceable identifiers, coordinates, brightness and spectral class; document ambiguities and corrections.
2. Implement shared observation-state and spherical projection with verifiable numerical cases; integrate it in the directory chart and disclose below-horizon objects.
3. Preserve tilt and star dragging as an explicit display layer; add a discoverable reset control and verify it restores the projected baseline.
4. Update documentation and scientific copy; run data checks, type-check/build, and browser interaction checks at desktop and mobile sizes.
