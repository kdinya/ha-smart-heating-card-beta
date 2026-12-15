# Smart Heating Card Beta

Standalone beta Lovelace card for the [Smart Heating](https://github.com/kdinya/ha-smart-heating) Home Assistant integration. This repository contains **frontend only**: it does not install or replace the Python integration and does not create any Home Assistant entities.

The beta card is intentionally registered under a separate type, so it can run next to the production card while the visual redesign is tested:

```yaml
type: custom:smart-heating-card-beta
entity: climate.your_smart_heating_entity
```

## Install and update through HACS

1. In HACS, open **⋮ → Custom repositories**.
2. Add `kdinya/ha-smart-heating-card-beta` and choose **Dashboard**.
3. Install **Smart Heating Card Beta**.
4. Add the card above to a dashboard and refresh the browser after an update.

For YAML-mode dashboards, add this resource manually because Home Assistant does not allow integrations or HACS to edit YAML resources:

```yaml
lovelace:
  resources:
    - url: /hacsfiles/ha-smart-heating-card-beta/smart-heating-card-beta.js
      type: module
```

Storage-mode dashboards should receive the resource automatically from HACS. If the card is not recognised after an update, use **HACS → Redownload**, restart Home Assistant, and refresh the browser cache.

## Work scope

All implementation work for this redesign is performed only in `kdinya/ha-smart-heating-card-beta`. The production repository [`kdinya/ha-smart-heating`](https://github.com/kdinya/ha-smart-heating) is treated as read-only and is consulted only for behavior comparison or for taking a specifically requested compatibility feature. No production files, branches, tags or releases are changed during beta development. See [`WORK_SCOPE.md`](WORK_SCOPE.md).

## Compatibility and safety

The beta card uses the same climate entity, switch entities, sensors, services, visual editor, schedule controls, outage/inverter controls, statistics and translations as the current production card. It calls only the Smart Heating integration's existing services. It does not modify backend files.

All settings saved in browser storage use the `smart-heating-card-beta-` prefix. Production-card settings are therefore left untouched, and beta settings can be removed independently by clearing that prefix from the browser's local storage.

## Design work

The default appearance follows the supplied dark glass/graphite controller reference, with a warm orange active state, a larger seven-segment temperature dial, compact weather and connection cards, and a five-button glass bottom rail. The default aspect ratio is 1.64; it remains configurable. A white glass theme inspired by the supplied light reference remains available with `theme: light` or the in-card theme toggle. Theme changes animate in place; reduced-motion preferences disable the transitions and decorative animation. The staged redesign plan and component boundaries are documented in [`docs/REDESIGN.md`](docs/REDESIGN.md).
The visual editor is organized around the same blocks: **General**, **Overall layout**, **Left block** (weather), **Center** (dial and temperatures), **Right block** (humidity, connection scheme and power/outage settings), **Panel**, and **Appearance**. Header-specific controls are no longer shown in the editor; active header-position YAML keys remain accepted for backward compatibility. The editor cleanup removed only unused helpers; runtime settings for existing dashboards and integration-provided sensors remain supported.
The runtime layout uses adaptive glass information rails that automatically collapse hidden metrics and switch to a stacked mobile arrangement in both themes. Theme typography, accent colors, major surfaces, spacing and radii are centralized in a design-token table. The HACS runtime remains a single standalone JavaScript file; its render shell, header, dial, weather rail, connection rail and bottom rail are separated into helper methods without adding a build step.

## Development

The root file is the HACS runtime artifact. The copy under `www/` is kept identical for local inspection and future packaging work.

```bash
npm install --no-save jsdom
npm test
npm run check
```

## License

MIT. See [`LICENSE`](LICENSE).
