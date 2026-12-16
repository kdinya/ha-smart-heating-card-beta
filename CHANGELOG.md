# Changelog

## 0.11.2 — 2026-12-16

Install through HACS by updating to 0.11.2. No storage migration.

- The current and target temperature digits look as before 0.10.3 again — thinner 7-segment strokes, the decimal part of the room temperature is back to 0.8 of the digit size. A size you set yourself in the editor is kept.
- The **Turn-off hysteresis** slider and −/+ start at 0.1 °C, the smallest value the integration accepts.
- Editor: **Card proportion (W/H)** moves in 0.01 steps, so its reset button brings back the default 1.64 exactly.

## 0.11.1 — 2026-12-16

Install through HACS by updating to 0.11.1. No storage migration; saved settings keep the old rule.

- New: **When to start pre-heat** — three rules for the pre-heat check before the outage, in the card editor (Control → Power outage and inverter) and in the outage window of the bottom panel:
  - **Target − value** — turns on if the room is at least the value below the target (the old rule, default);
  - **Target + turn-off delta** — turns on if the room is below target + the turn-off hysteresis; no value needed, the current delta is shown;
  - **Target + value** — turns on if the room is not above target + the value; the boiler then heats at least up to that point.
- Sent to `smart_heating.set_power_outage` as `preheat_mode` = `below` / `off_delta` / `above`. Needs Smart Heating integration with `preheat_mode` support (production commit 855c7a6); older integrations ignore the choice and keep the "Target − value" rule.

## 0.11.0 — 2026-12-15

Install through HACS by updating to 0.11.0. No storage migration.

- Default backgrounds are now photos: four WebP images embedded in the card (about 150 KB in total), picked by theme (dark / light) and by layout (wide cards get the horizontal photo, the phone layout gets the vertical one). The old generated SVG scenes are removed.
- A background image set in the editor ("Власне зображення фону") still takes priority and is used for both layouts and both themes.
- Default background blur is 2 px (was 8 px) because the photos are already soft. A blur value you set yourself is kept.
- `tests/card_smoke.mjs` checks that the four defaults are distinct.
- All pop-up windows (settings, program, statistics, power outage, confirmations, alerts) are now truly modal: while one is open, the card underneath is inert (no taps, no keyboard focus), the page behind cannot be scrolled or dragged (wheel, touch, and swipe gestures of the dashboard are blocked), focus stays inside the window and returns to the previous control on close, and Esc closes the top window. Scrolling inside the window itself still works.
- Performance: the animated flame no longer uses `filter: blur()` or `will-change` on its animated parts. With the flame running, the card was repainting blurred layers on every frame, which made large screens (tablets) lag while phones stayed smooth. In a headless Chromium test the frame rate with the flame on went from about 15 to about 59 fps; the flame looks the same.

## 0.10.4 — 2026-12-15

Install through HACS by updating to 0.10.4. No storage migration. A custom background image you set in the editor is not affected.

- New default background scenes, closer to the reference design. Dark: dark blue-teal room, window at the top right, warm glow at the top centre, dark olive leaves at the corners and the right edge, a darker wood desk with a warm sheen. Light: warm cream wall, pleated curtains, a soft window on the left, saturated olive leaves at the left corners, light oak desk.

## 0.10.3 — 2026-12-15

Install through HACS by updating to 0.10.3. No storage migration.

- Central dial matches the reference design more closely: a thicker, darker gunmetal ring (the orange arc is the same thickness), no black gap between the ring and the dial face, a thinner face edge line, and heavier digits.
- Default size of the decimal part of the room temperature is 0.66 (was 0.8), as in the design. A value you already set in the editor is kept.

## 0.10.2 — 2026-12-15

Install through HACS by updating to 0.10.2. No storage migration.

- Bottom panel buttons now match the reference design: the extra inner ring and the outer double outline are gone. Each button is a single round button with a thin border; the active one has an orange border with a soft glow. Both dark and light themes.

## 0.10.1 — 2026-12-15

Install through HACS by updating to 0.10.1. No storage migration: every saved value keeps its look.

- "Opacity of all blocks" and "Panel opacity" now cover the whole range: 0 % fully opaque, 50 % the usual glass, 100 % fully transparent. Before, the solid end was only the glass look, so the blocks and the panel could be made transparent but never opaque. Stored values 0–1 look exactly as before; new values above 1 (up to 2) add a solid fill. A slider that showed 0 % now shows 50 % (same look).
- `tests/controls_regression.mjs` checks the three slider positions and the generated `--blk-solid` / `--pnl-solid` values.

## 0.10.0 — 2026-12-15

Install through HACS by updating to 0.10.0. No storage migration. New optional key `send_delay` (ms, default 800).

- Card −/+ (target, Eco) and Quick settings: the new value is shown at once and sent to Home Assistant only after the taps stop (800 ms; 250 ms after a slider is released). Five quick taps are one service call instead of five. A value still waiting is sent when the browser tab is hidden or the card is removed. Editor → General: "Delay before −/+ is sent to Home Assistant" (0 = send at once).
- Faster updates: a state change re-parses only the part of the card that changed (background, header, left blocks, right blocks, dial, bottom panel are cached separately); block shapes are measured only when the size or layout changes, not on every update. Measured in Chromium: about 8.4 → 5 ms per update, forced page layout per update removed.
- Theme switch happens in one frame: the 0.45 s colour/shadow transitions that repainted every blurred layer are turned off while switching.
- Blocks and bottom panel look more three-dimensional: light top edge, darker bottom edge, soft sheen and a deeper shadow, in both themes. Opacity sliders still apply.
- Right block titles (Room humidity, Connection scheme, contact labels) use sentence case like the left blocks instead of capitals.
- Stage D: checked at 16:9, 4:3, portrait and phone width in both themes with reduced motion; added a visible keyboard focus ring on the card buttons.
- New test `tests/perf_debounce.mjs` (delay, one call per burst, send on remove, partial update); runs in CI.

## 0.9.3 — 2026-12-15

Install through HACS by updating to 0.9.3. No storage migration.

- Fixed (visual editor): after 0.9.2 every slider except the two opacity sliders showed `1 − value` instead of the saved value, so sliders jumped back (for example a 20 px radius showed 0) and −/+ only ever produced 1 or 0. Only "Opacity of all blocks" and "Panel opacity" are shown inverted now (0 % solid, 100 % see-through); all other sliders show their real value.
- Visual editor: −/+ and ↺ save at once, so quick taps add up; a slider move is no longer undone when Home Assistant hands the same config back (the editor is not rebuilt for its own changes); releasing a slider always saves the final value. Opacity readouts no longer show values like 30.000000000000004.
- Card settings (Quick settings: hysteresis on/off, target step, relay timeout, min/max target) and the schedule window (target and Eco −/+): the value changes on screen at once and quick taps add up before Home Assistant confirms; an unrelated update no longer rolls it back. One shared binding replaces the six copied handlers.
- Fixed: touching a settings slider and scrolling on a phone (pointer cancelled) could stop the card from updating until reload.
- Dark and light themes: the left and right blocks use the same glass gradient as the bottom panel (light top edge fading to a darker bottom) instead of a flat dark fill. "Opacity of all blocks" keeps working.
- New test `tests/controls_regression.mjs` checks every editor slider and the −/+ / slider pairs in the card; it runs in CI.

## 0.9.0 — 2026-12-15

Install through HACS by updating to 0.9.0. No storage migration: all new options have defaults that keep the 0.8.0 look.

- New flame on the dial while contact 1 is closed: soft, layered fire tongues with a bright core, flames that break off and rise, a flickering glow and a row of blue burner jets. Built only from animations the GPU handles (movement and fade), about 15 animated elements, paused when the card is off screen and simplified in the editor preview. The flame no longer depends on "Dial effects over the design"; it has its own switch.
- Editor → Appearance: "Flame look" — Live fire (default) or Gas burner (blue). "Flame opacity" slider (was "decorative effect opacity").
- Editor → General layout → Opacity: "Opacity of all blocks" (block backgrounds and edges; text and icons stay solid) and "Panel opacity" (bottom panel background, border, shadow and blur). New keys `blocks_opacity`, `panel_opacity` (0–1, default 1).
- Editor → General layout → Phone (narrow screen): "Space above the dial" and "Space below the dial" (px, −200…120, default 0). Negative values pull the dial up under the top blocks and the blocks below up onto the dial; the card gets shorter accordingly. On phones the dial is now always drawn under the blocks. New keys `m_dial_top`, `m_dial_bottom`.
- Fixed: on wide screens the −/+ buttons could stop responding when the left or right block column reached the dial (after changing column width, position or gap) — the invisible rectangle of a block caught the tap. Blocks now let taps through everywhere except their own controls (theme switch, contact buttons, alerts).

## 0.8.0 — 2026-12-15

Stage D7: phone layout, theme schedule, faster taps. Install through HACS by updating to 0.8.0.

- Phone layout (narrow or portrait screens): HEAT and the clock/date block side by side, the dial full width below, then two columns — outdoor temperature, wind, rain and status on the left; humidity and connection scheme on the right — and the bottom panel full width. Drawn on a fixed 400 px phone canvas and scaled to the card width, so it looks the same on every phone. Dark and light themes.
- New editor option "Card layout": Auto (default), Phone, Wide.
- Settings → Theme: switch the theme on a schedule, with the times for the light and the dark theme. A manual toggle lasts until the next scheduled change. Saved on the device.
- Speed: Home Assistant updates now change only the parts of the card that differ (about 1 element per temperature update instead of ~390), so buttons are no longer replaced under the finger and every tap registers. Glass blur was removed from blocks (heavy on phones and tablets); taps no longer wait for the double-tap zoom delay.
- −/+ : quick taps add up and the new target shows on the dial at once, before Home Assistant confirms.
- Fixed: on narrow screens the card collapsed to zero height.

## 0.7.1 — 2026-12-15

Stage D6: polish of the reference match. Install through HACS by updating to 0.7.1.

- Speed: the static stylesheets (~100 KB) are no longer re-inserted on every Home Assistant update — only the markup changes. A temperature update is about 2.5× cheaper; theme switching no longer runs long colour transitions over the whole card.
- Editor preview now matches the dashboard: in landscape the card is drawn on a fixed 1280 px design canvas and scaled to its width, so text sizes, dial position and blocks are identical everywhere.
- Editor preview is lightweight: blur, glow animations, transitions and block shadows are switched off while editing; sliders refresh the preview at most every 120 ms and commit on release.
- Left and right blocks: titles wrap to two lines and keep clear of the dial edge; editor has separate title and value size for every block; columns are set by width and height (column scale removed from the editor, YAML keys still work).
- Glass blocks: one clean edge with a softer, shorter shadow (no doubled contour).
- Left block 5: the power-outage / pre-heat settings moved into its own editor section.
- Bottom panel: corner radius setting; button gap now works (`panel_btn_gap`).
- Centre: °C is aligned to the bottom of the current-temperature digits; the target digits have a dark halo to stay readable over the flame; the duplicated "Центральне коло" position group was removed (one centre group remains).
- Theme toggle: no grey tap square and no focus outline.

## 0.7.0 — 2026-12-15

Stage D5: right blocks. Install through HACS by updating to 0.7.0.

- Four glass blocks on the right: 1 clock, date and signal, 2 room humidity, 3 connection scheme, 4 a spare block (hidden by default, ready for an entity later).
- Right edge aligned with the bottom panel; the left edge of every block follows the central dial as a concentric arc with a small gap, mirroring the left column.
- Clock in the 7-segment font with four green signal bars and the date as "Вт, 15 грудня 2026 р."; orange drop icon for humidity; round contact buttons (thermometer with gear, stopwatch) with red "!" alert badges and two-line labels, as in the reference, in both themes.
- Block titles never overflow: they wrap to a second line (also on the left column).
- Theme toggle: switching to dark now also switches the default background scene to the dark one (it stayed light until the next full render).
- Editor "Правий блок": column position/size, block width, gap to the dial, spacing, corner radius; per block show/hide, height and content position/size; clock block can hide the date or the signal.
- Migration: `humidity_x/y/s` and `scheme_x/y/s` now offset the content inside their blocks; their defaults are reset to 0/0/1, so old values from the previous layout should be reset in the editor. New: `right_x/y/s`, `rb_width`, `rb_gap`, `rb_spacing`, `rb_radius`, `clock_visible`, `rb_date_visible`, `rb_signal_visible`, `scheme_visible`, `extra_visible`, `rb_<clock|humidity|scheme|extra>_h`, `rb_clock_x/y/s`, `rb_extra_x/y/s`.
- The header clock and signal are replaced by block 1.

## 0.6.0 — 2026-12-15

Stage D4: left blocks. Install through HACS by updating to 0.6.0.

- Five glass blocks on the left: 1 HEAT (flame tile, title, subtitle, grid/inverter icon), 2 outdoor temperature, 3 wind, 4 precipitation, 5 status row (power-outage plug, pre-heat thermometer, theme toggle).
- Left edge aligned with the bottom panel; the right edge of every block follows the central dial as a concentric arc with a small gap, recalculated when the card is resized or the dial moves.
- New icons for the flame, thermometer, wind, plug and pre-heat to match the reference; grid warning is now a red triangle.
- Editor "Ліва частина": column position/size, block width, gap to the dial, spacing, corner radius; per block show/hide, height and content position/size.
- Migration: the old weather-rail keys `weather_x/y/s`, `outdoor_x/y/s`, `wind_x/y/s`, `rain_x/y/s` are no longer used (the layout changed); use `left_*` and `lb_<block>_*`. `outdoor_visible`, `wind_visible`, `rain_visible` keep working. New: `heat_visible`, `status_visible`, `left_x/y/s`, `lb_width`, `lb_gap`, `lb_spacing`, `lb_radius`, `lb_<heat|outdoor|wind|rain|status>_h/x/y/s`.
- The header title moved into block 1; the header keeps the clock and signal in place.

## 0.5.1 — 2026-12-15

Central dial polish. Install through HACS by updating to 0.5.1.

- Dial digits use the original 7-segment font again (`fonts/7segment.woff`); the broken embedded copy is fixed, so the font also loads outside HACS. DSEG7 removed. Digit sizes re-tuned to the reference.
- −/+ buttons get the reference gradient (warm grey highlight top-left to near-black), thinner and larger glyphs.
- Every dial element follows its editor settings again: whole centre group, dial, current temperature (position, size, decimal size, unit size, digit spacing), target temperature (incl. optional °C and its gap), −/+ buttons (position, size, gap, diameter, icon size).
- New editor block "Блок увімкнення / вимкнення світла": show/hide plus position and size (`power_visible`, `power_x`, `power_y`, `power_s`).
- Editor: "Вся центральна частина" moved from the layout section into "Центральна частина"; animations stay under "Зовнішній вигляд".
- Default `room_decimal_size` is now 0.8.

## 0.5.0 — 2026-12-15

Reference design step D3 (central dial). Install through HACS by updating to 0.5.0.

- Rebuilt the central dial to the reference: brushed-metal bezel (silver in the light theme), orange glowing arc from ≈ 8 o'clock to ≈ 1 o'clock (grey when the thermostat is off), dark groove, thin silver rim and a dark glossy face with a diagonal reflection.
- Digits now use DSEG7 Classic Bold (SIL OFL 1.1, embedded and shipped in `fonts/`): large room temperature with a smaller decimal and a seven-segment °C mark; target temperature without a unit between the buttons.
- Power schedule line restyled: green bulb + label and a green glowing pill with a clock icon; the "о / at" prefix is hidden visually but kept in the text.
- −/+ buttons: dark discs with an orange ring and glow, thick white SVG glyphs, placed on the lower part of the face.
- Landscape geometry: diameter ≈ 45 % of the card width, centre ≈ 41 % of its height; editor offsets for the climate group and dial still apply relative to the defaults.
- The animated dial background (ticks/sweep) and the burner flame are not part of the reference and are hidden by default. New option `dial_effects: true` (editor: Зовнішній вигляд) shows them over the design again.

## 0.4.0 — 2026-12-15

Reference design steps D1 (background) and D2 (bottom panel). Install through HACS by updating to 0.4.0.

### Fix (re-published in place)

- Removed the large frosted glass container behind all content. The background image now sits directly behind the elements, with no underlay block. The `bg_panel` / `bg_panel_blur` options and their editor controls are gone (old YAML values are ignored).
- Bottom panel moved closer to the reference: pill-shaped frosted bar (~15 % tall), lighter glass with blur, thicker metal button rims and larger icons in both themes.

### Stage D2 (bottom panel)

- Rebuilt the bottom rail to the reference geometry: a full-width frosted glass bar (≈95 % of the card, ≈14 % tall, rounded corners) with five equal columns and round metal buttons (≈7.35 % of the card width) in both themes.
- Active buttons get the orange ring and glow; inactive ones keep the silver ring. New filled gear icon and a two-tone flame icon; button labels are not shown, as in the reference.
- The rail is now positioned absolutely and the screen reserves room above it. Legacy panel tuning defaults (`panel_s`, `panel_h`, `panel_button_size`, `panel_gap`) were reset to neutral values; existing YAML overrides still work as offsets/scale.

### Stage D1 (background)

- Added a dedicated background layer behind the card: default blurred interior scenes for the dark and light references, adjustable blur (`bg_blur`, 0–40 px) and dimming (`bg_dim`, 0–80 %).
- Added `bg_image` for a custom background (`/local/…`, `/api/image/serve/…`, `https://…` or an embedded data URL). URLs are validated and escaped before they reach the style attribute.
- New "ФОН / BACKGROUND" editor section with an upload button (stored through Home Assistant's image API, with a compressed embedded-JPEG fallback), a URL field, a reset-to-default button and blur/dimming/glass sliders.
- Theme switching still updates the card in place, including the background scene.

## Unreleased — Stage C

- Split the standalone render shell into explicit header, dial, weather, connection and bottom-rail helpers; the HACS root artifact and `www/` mirror contract remain unchanged.
- Applied the white reference treatment to header capsules, weather/connection blocks and the bottom rail alongside the graphite theme, with in-place 450 ms transitions and `prefers-reduced-motion` support.
- Added behavior tests for header YAML aliases, YAML-only temperature visibility, theme persistence and no-DOM-rebuild theme toggles.
- Removed the unused editor text-field helper and unreachable connection-section guard without deleting runtime compatibility settings.

## 0.3.0 — 2026-12-15

- Completed Stage B with a centralized design-token table for typography, accent colors, shells, glass surfaces, spacing, radii and the thermostat display.
- Made the graphite/dark glass theme the default to match the supplied reference; the light theme remains available through the existing card configuration and quick toggle.
- Tuned the default card aspect ratio to 1.64, enlarged the seven-segment thermostat, and added glass capsules for the brand and clock.
- Kept climate entities, service calls, controls, and beta storage behavior unchanged.

## 0.2.0 — 2026-12-15

- Added the light glass controller theme inspired by the supplied reference.
- Added responsive block layout for narrow screens: weather, climate and connection blocks reflow without overlap.
- Added `theme: light` by default and `theme: dark` for comparison.
- Added a touch-friendly quick light/dark switch beside the lower-left status icons; the beta theme preference persists independently in browser storage.
- Reorganized the visual editor into block-based sections for overall layout, left/weather, center, right/connection, panel and appearance; removed the separate header section from the editor while preserving its YAML compatibility.
- Added adaptive glass rails for the left weather and right connection blocks, with automatic spacing and matching narrow-screen behavior in both themes.
- Added one-time migration from production-card browser storage keys into the beta namespace.
- Added explicit repository-scope documentation: beta work only; production repository is read-only.

## 0.1.0 — 2026-12-15

- Initial beta release as a standalone HACS Dashboard plugin.
- Migrated the current Smart Heating Lovelace card without the Python integration.
- Registered the isolated card type `custom:smart-heating-card-beta` and editor.
- Isolated browser storage keys so beta settings cannot overwrite production-card settings.
- Added a CI smoke test, HACS metadata, and a staged redesign plan.
