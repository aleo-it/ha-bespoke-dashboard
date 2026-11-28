# Performance and pitfalls (each one bit us once)

## Performance on old tablets

| Problem | Fix (already in the template) |
|---|---|
| HA pushes a new `hass` for **every** entity change (power sensors update several times a second); redrawing everything each time burns the CPU | Build a watch list of the entities the panel shows; redraw only when one of them changed (`prev.states[id] !== next.states[id]`); throttle to ≥1 s in lite mode. Rebuild the list every 10 min |
| Scanning all `hass.states` several times per update (1000+ entities) | Precompute lists (people, openings, hazards, climates, power) in the watch builder |
| Power totals change constantly | Recompute them on the 10 s clock tick, not on state pushes |
| `filter: blur(100px)` background orbs | Use `radial-gradient(closest-side, color, transparent)` — same look, almost free |
| Nested `backdrop-filter` glass | Lite mode (`performance: "auto"` → low memory/cores/old Android) removes it; over a smooth background nobody notices |
| Infinite/decorative animations | Disabled in lite mode; keep tap feedback |
| Big images | ≈1200 px JPEG, preload with `new Image()` |

Measure instead of guessing: wrap `_update` in the console, count redraws and ms per redraw over 30 s.

## Custom-panel gotchas

- **Element upgrade shadowing**: if the module loads after HA created `<home-panel>` and assigned
  `hass`/`panel`, those became own properties that shadow the class setters → the panel stays empty.
  Re-apply own properties in the constructor (template does), and use the loader's top-level `await`.
- **Cache**: kiosk WebViews keep `module_url` forever → use the loader with `?t=Date.now()`.
- **Sidebar**: hide it with `hass-dock-sidebar {dock: "always_hidden"}` and restore the previous value
  on disconnect. Dispatch these events **on `document.querySelector("home-assistant")`** — in
  `disconnectedCallback` the panel is detached and bubbling events never arrive. The setting is stored
  per browser (`localStorage.dockedSidebar`). Open the menu with `hass-toggle-menu`.
- **More-info**: `this.dispatchEvent(new CustomEvent("hass-more-info", {detail:{entityId}, bubbles:true, composed:true}))` (long-press).
- **Navigation to HA pages**: `history.pushState(null, "", "/energy"); window.dispatchEvent(new CustomEvent("location-changed"))`.
- **Lazy HA elements**: `ha-camera-stream` etc. are not defined in a custom panel → `window.loadCardHelpers()` (see cameras.md).
- **SVG hit-testing**: a shape with `fill: none` receives no touches. Keep tap areas filled with
  `rgba(0,0,0,0)` and/or `pointer-events: all` — this broke tapping lit rooms once.
- **`[hidden]` vs CSS display**: `display:flex` on a class overrides the `hidden` attribute; add
  `.x[hidden]{display:none}`.
- **Shadow DOM + fonts**: `@font-face` must be global — append the Google Fonts `<link>` to
  `document.head`, not inside the shadow root.
- **Locale**: format numbers/dates with the configured locale (`toLocaleString(LOCALE, …)`).

## Wall-tablet gotchas

- **Screen goes dark after ~1 min** on Android WebView over http: no Screen Wake Lock API
  (`isSecureContext` is false). Play a muted, looping, `playsinline` 2 KB blank video while the panel
  is open (`scripts/make_awake_video.sh`); retry `play()` on the next touch and on `visibilitychange`.
  Fully Kiosk's `keepScreenOn` alone was not enough. Keep alarm automations that turn the screen off working.
- **"Usual rules" lost after switching dashboards**: the old Lovelace dashboard may have relied on a
  Lovelace plugin (Wallpanel keep-awake, kiosk-mode). Custom panels do not load Lovelace resources —
  re-implement what mattered.
- **Screenshots via Fully** show the last frame while the screen is off; check `switch.<tablet>_screen`.
- **Testing**: never press real controls (lights, covers, alarm) to test UI — fake states in the
  console, test only harmless UI (opening a room panel, popups). Say what you did not test.

## Tooling gotchas

- zsh: quote URLs containing `?` (`curl '...?v=2'`), it is a glob character.
- HA template output limit ~16 KB: inventory per domain/area.
- `homeassistant.check_config` returns success even with errors; look for the "Invalid config"
  persistent notification.
- `homeassistant.restart` drops the MCP connection — the error is expected; poll HTTP until it is back.
