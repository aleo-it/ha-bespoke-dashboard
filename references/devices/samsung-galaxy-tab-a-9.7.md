# Samsung Galaxy Tab A 9.7 (SM-T550 Wi-Fi / SM-T555 LTE)

Field-tested: this is the device the template was tuned on, running Fully Kiosk as a hallway panel.

- **Screen**: 9.7" 1024×768, 4:3, ~132 ppi → CSS viewport **1024×768 at DPR 1** in landscape
  (Fully reports `screen_orientation = 90`). Low density: hairline serifs and 11 px text look poor.
- **OS / engine**: Android 7.1 with the system Android System WebView (Chromium; version depends on
  updates). Plain `http://` to HA → **no Secure Context → no Screen Wake Lock API**.
- **Hardware**: Snapdragon 410 (4× Cortex-A53), Adreno 306, 1.5–2 GB RAM. `hardwareConcurrency` = 4 →
  the panel's `performance: "auto"` picks **lite** mode.
- **Kiosk**: Fully Kiosk Browser + HA's Fully Kiosk integration: `switch.<tablet>_screen`,
  `button.<tablet>_load_start_url`, `sensor.<tablet>_current_page`, `image.<tablet>_screenshot`,
  services `fully_kiosk.set_config` / `fully_kiosk.load_url`.

## Config preset

Use `assets/presets/galaxy-tab-a-9.7.yaml` (a `panel_custom` `config:` block). Key choices and why:

| Setting | Value | Why |
|---|---|---|
| `performance` | `lite` (auto also picks it) | no live backdrop blur, short shadows, no decorative loops |
| `plan3d` | `false` | CSS 3D plan is too heavy; image plan + light pools looks better anyway |
| `sheetMode` | `drawer` | three columns squeeze the plan to ~440 px; the drawer roughly doubles it |
| `keepAwake` | `true` | Android sleeps after ~1 min; Fully's `keepScreenOn` was not reliable here |
| `blur` | `0`–`12` | blur is mostly invisible over gradient backgrounds and costs GPU |
| images | ≤1200 px JPEG (50–170 KB) | Wi-Fi + decode time |
| screensaver `idleMinutes` | 3 | replaces Fully's screensaver — turn Fully's off |

## Layout notes (built into the template's 901–1180 px breakpoint)

- Outer padding/gaps 12 px; status rail 206 px; room drawer 300 px over the plan.
- Clock ~48 px; alarm button shows only its state (the confirm hint appears on first tap) — at this
  width "Alarm off · Arm" clips.
- Status chips on a single line (`height` + `overflow:hidden`), extra chips hidden, never wrapped.
- Scene bar: six equal buttons, icon above label, 13 px; the "tap a room…" hint is hidden.
- Lock height to the viewport (`100dvh` / `100vh`) and scroll inside the drawer only.
- Fonts: Android has no SF; Inter (opsz) renders cleanly; system text renders slightly larger than in
  desktop previews — leave ~10% slack in tight rows.

## Known issues and fixes

- **Screen dark after ~1 minute** (logbook: `switch.<tablet>_screen` off with no context) →
  panel `keepAwake` blank-video loop. Verified staying on for 5+ minutes untouched.
- **Old version keeps showing** after deploys → loader with `?t=` cache-busting (needs one HA restart
  to switch `module_url` to the loader; afterwards a page reload is enough).
- **Panel empty after restart** → element-upgrade property shadowing; fixed in the template.
- **The previous Lovelace dashboard kept the screen on via Wallpanel**; switching the kiosk to the
  custom panel loses that — the panel's keep-awake covers it.
- **Measured**: with the watch-list gating, most HA state pushes are skipped; redraws take a few ms on
  desktop, an order of magnitude more on this tablet — throttled to once a second in lite mode.

## Verified on the device

Layout at 1024×768, 2D image plan with light pools, drawer, opaque popups, Immich screensaver,
keep-awake, start URL via Fully, Apple-style typography with Inter — all checked through
`image.<tablet>_screenshot`. Tapping real controls was left to the user.
