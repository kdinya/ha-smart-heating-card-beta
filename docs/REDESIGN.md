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
- **Stage B — design tokens:** completed in 0.3.0. Typography, accent colors, shell/glass surfaces, spacing, radii and thermostat sizing are centralized in a theme token table. Dark graphite is the default to match the supplied reference; explicit light-theme configuration remains supported.
- **Stage C — shell refactor:** completed. The single-file runtime now delegates the shell, header, dial, weather rail, connection rail and bottom rail to render helpers; critical selectors and Home Assistant service behavior remain unchanged. The white reference styling was brought into parity with the dark theme, with in-place theme transitions and reduced-motion support. No module bundler was introduced because HACS and CI require the root runtime to remain a standalone artifact.
- **Stage D — visual comparison:** ✅ done in 0.10.0 — checked at 16:9, 4:3, portrait and narrow mobile widths in both themes with reduced-motion snapshots; keyboard focus ring added, touch targets (−/+ and panel buttons) stay ≥ 44 px on a phone.
- **Stage F — block editor:** completed in 0.2.0. The visual editor is organized around the reference layout: left weather block, center dial and temperature elements, right humidity/connection block, bottom panel and appearance. Header-only controls are hidden from the editor while remaining YAML-compatible in the runtime.
- **Stage G — adaptive glass rails:** completed in 0.2.0. The left weather and right connection rails use reference-like glass blocks, collapse hidden metrics without empty slots, and share responsive stacking behavior in both themes.
- **Stage D1 — reference match, step 1 (background):** the card now owns a background scene (default dark/light interiors or a user image, adjustable blur and dimming) and the outer glass container of the reference. Next steps, each on its own branch merged into `main`: D2 bottom panel, D3 central dial, D4 left blocks, D5 right blocks.
- **Stage D3 — reference match, step 3 (central dial):** completed in 0.5.0. Metal bezel with orange glowing arc, dark glossy face, DSEG7 digits, green power-schedule pill and orange-ringed −/+ buttons. 0.5.1 restores the original 7-segment font, adds the button gradient and wires every dial element and the power block to the editor. Next: D4 left blocks, D5 right blocks.
- **Stage D4 — reference match, step 4 (left blocks):** completed in 0.6.0. Five glass blocks (HEAT, outdoor temperature, wind, precipitation, status/theme icons), left edge on the bottom panel line, right edge drawn as an arc concentric with the dial. All settings in the editor. Next: D5 right blocks.
- **Stage D5 — reference match, step 5 (right blocks):** completed in 0.7.0. Four glass blocks (clock/date/signal, humidity, connection scheme, spare block hidden by default), right edge on the bottom panel line, left edge drawn as an arc concentric with the dial. All settings in the editor.
- **Stage D6 — polish:** completed in 0.7.1. Fixed 1280 px design canvas (preview = dashboard), lightweight editor preview, static styles kept between updates, per-block title/value sizes, column width/height, panel radius and button gap, °C baseline, target halo.
- **Stage E — production migration:** deferred until beta validation and a separate explicit user request. Production is read-only during beta work; any future migration must be a separate task.

## Release discipline

Every beta release must pass JavaScript syntax checking, mirror-file comparison and the headless DOM smoke test. HACS installs the tagged GitHub release, not merely the latest commit on `main`, so each user-visible update must have a version tag and GitHub release.
