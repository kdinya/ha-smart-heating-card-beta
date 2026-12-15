# Beta redesign plan

## Goal

Evolve the existing Smart Heating card toward the supplied dark-glass controller reference while keeping the current Smart Heating backend contract stable. The beta repository is deliberately frontend-only so visual experiments can be installed through HACS and compared with the production card on the same dashboard.

## Repository boundary

All redesign commits are made only in `ha-smart-heating-card-beta`. The production repository is read-only during beta development; it is used only as a comparison/reference source or for importing a specifically requested existing feature.

## Non-negotiable compatibility

- Keep `entity` as the required climate entity configuration.
- Keep existing climate and `smart_heating` service calls unchanged.
- Keep the current editor and all existing controls available during the beta.
- Never reuse production browser-storage keys.
- Keep the card responsive for narrow mobile dashboards and wall tablets.
- Keep the runtime artifact at the repository root for HACS.

## Visual direction

1. **Shell:** dark graphite glass surface, soft inset border, layered depth and restrained blur.
2. **Primary dial:** large high-contrast seven-segment temperature readout with orange active arc and cool idle state.
3. **Information rails:** weather and connection data remain secondary, compact and readable.
4. **Status language:** green means active/healthy, amber means scheduled or attention-needed, red means unavailable/alarm.
5. **Bottom rail:** power, schedule, heating, statistics and settings remain reachable with large touch targets.
6. **Motion:** effects are decorative, pause when hidden or reduced-motion is requested, and never reduce text contrast.

## Suggested implementation stages

- **Stage A — beta packaging:** completed in 0.1.0. Isolated HACS plugin, card type, editor type, storage namespace, CI smoke test and documentation.
- **Stage B — design tokens:** move colors, radii, shadows, spacing and typography into one token table at the top of the card. Add a small `theme` configuration object without changing entity behavior.
- **Stage C — shell refactor:** separate shell, header, dial, weather rail, connection cards and bottom rail into render helpers. Preserve selectors used by the editor and smoke tests during the transition.
- **Stage D — visual comparison:** tune the reference look at 16:9, 4:3, portrait and narrow mobile widths. Use reduced-motion snapshots and verify keyboard/touch targets.
- **Stage E — production merge:** after beta validation, copy the card changes into `ha-smart-heating`, restore the production card type, bump the production version and release. The beta repository can then be archived.
- **Stage F — block editor:** reorganize the visual editor around the reference layout: left weather block, center dial and temperature elements, right humidity/connection block, bottom panel and appearance. Header-only controls are hidden from the editor while remaining YAML-compatible in the runtime.
- **Stage G — adaptive glass rails:** style the left weather and right connection rails as reference-like glass blocks, collapse hidden metrics without empty slots, and apply the same responsive stacking behavior to both light and dark themes.

## Release discipline

Every beta release must pass JavaScript syntax checking, mirror-file comparison and the headless DOM smoke test. HACS installs the tagged GitHub release, not merely the latest commit on `main`, so each user-visible update must have a version tag and GitHub release.
