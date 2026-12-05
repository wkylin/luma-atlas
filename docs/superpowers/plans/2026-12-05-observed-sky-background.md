# Catalogue-Based Sky Background

**Goal:** Replace the Milky Way background image with a canvas based on catalogue star positions for the same Shanghai observation instant used by the chart.

**Architecture:** Generate a compact HYG v4.0 bright-star subset with attribution. Project its J2000 coordinates to the local sky using the shared precession, sidereal time and stereographic camera; render the Milky Way glow as an illustrative band following the calculated galactic plane. Keep background rendering static between resize events and use the same frozen session instant as the interactive chart.

**Checks:** Compare expected positions against the shared projection math, check below-horizon filtering, verify the asset replaces all image uses, and inspect desktop/mobile rendering and chart interactions. Disclose that the dark sky, haze, daylight display and decorative foreground constellations are visual presentation rather than a photograph.
