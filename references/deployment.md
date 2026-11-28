# Deployment: Home Assistant custom panel + wall tablet

## Contents
1. Getting file access to /config
2. Files to copy
3. Registering the panel (panel_custom + loader)
4. Validating and restarting
5. Making it the tablet's default (Fully Kiosk)
6. Verifying on the real device
7. Updating later

## 1. Getting file access to /config

The panel lives in `/config/www/<name>/`, served by HA at `/local/<name>/`. Ways in, best first:

- **Samba share add-on** → mount `smb://<ha-host>/config` (macOS: Finder › Go › Connect to Server;
  it appears at `/Volumes/config`). Then ask for folder access to that exact path.
- **SSH / Terminal add-on**: `scp` into `/config/www/`.
- **Studio Code Server / File editor add-on**: the user pastes files.

Never guess credentials or read secrets from `secrets.yaml`/`.storage` to get in. If you cannot reach
`/config`, hand the user the files and the exact steps.

## 2. Files to copy

```
/config/www/home-panel/
  home-loader.js      # registered in panel_custom; never changes
  home-panel.js       # the panel (edit DEFAULT_CONFIG first)
  plan.jpg            # optional: top-down render of the home (scripts/make_plan_images.py)
  plan-night.jpg      # optional: night version
  plan-lit.jpg        # optional: warm-lit version
  awake.mp4           # optional: keep-awake clip (scripts/make_awake_video.sh)
```

Keep images small (≈1200 px wide JPEG, 50–170 KB): wall tablets are slow and on Wi-Fi.

## 3. Registering the panel

Back up `configuration.yaml` first (`cp configuration.yaml configuration.yaml.bak-<name>`), then append:

```yaml
panel_custom:
  - name: home-panel                 # must equal the custom element name
    url_path: home                    # → http://<ha>:8123/home ... pick a free path
    sidebar_title: Home
    sidebar_icon: mdi:home-variant
    module_url: /local/home-panel/home-loader.js?v=1
    # config:                         # optional overrides of DEFAULT_CONFIG
    #   blur: 0
    #   screensaver: { album: "Family" }
```

Why a loader: `module_url` is fixed, so kiosk browsers cache the panel forever. The loader imports
`home-panel.js?t=<now>` with a top-level `await`, so every reload gets the newest panel and HA only
creates the element after it is defined. Bump `?v=` only if you change the loader itself.

Pick a `url_path` that does not clash with an existing Lovelace dashboard (`lovelace_dashboards` in
`.storage` lists them). Custom panels do not appear in Settings › Dashboards — that page only lists
Lovelace dashboards; the panel shows up in the sidebar instead.

## 4. Validating and restarting

1. Run `homeassistant.check_config` (MCP `call_action`, or Developer tools › YAML › Check).
   It reports errors through a persistent notification titled "Invalid config" — check for it.
2. `panel_custom` is only read at startup → a **restart** is needed. Restarting takes automations,
   dashboards and the app offline for about a minute: ask the user before restarting.
3. After the restart, poll `http://<ha>:8123/local/home-panel/home-loader.js?v=1` until it returns 200
   (quote URLs in zsh: `?` is a glob character), then open `/home`.

Panel-only changes (editing `home-panel.js`, images) never need a restart — just reload the page.

## 5. Making it the tablet's default (Fully Kiosk)

If the tablet runs Fully Kiosk with the HA **Fully Kiosk Browser** integration, set it from HA
(the user asked for it, so this is in scope; still say what you are changing):

```yaml
action: fully_kiosk.set_config
data: { device_id: <tablet device id>, key: startURL, value: "http://<ha-ip>:8123/home" }
---
action: fully_kiosk.load_url
data: { device_id: <tablet device id>, url: "http://<ha-ip>:8123/home" }
```

`button.<tablet>_load_start_url` reloads the start page later. Use the IP/host the tablet already
uses (see `sensor.<tablet>_current_page`).

Screen-on behaviour: Fully's `keepScreenOn` setting is not reliable on every Android build, and an
old Lovelace dashboard may have kept the screen on through Wallpanel (`keep_screen_on_time`) — which
a custom panel does not load. The panel's `keepAwake` (wake lock or blank looping video) replaces it.
Turn off Fully's own screensaver so it does not fight the panel's photo screensaver.

## 6. Verifying on the real device

The Fully integration exposes `image.<tablet>_screenshot`. Open its `entity_picture` URL with a
cache-busting `&n=<timestamp>` to see exactly what the tablet shows. If the screenshot looks frozen
(old clock), check `switch.<tablet>_screen` — when the screen is off Fully returns the last frame.
The logbook for `switch.<tablet>_screen` with an empty context means the device itself switched off
(Android timeout), not an automation.

Emulate the tablet in a desktop browser at its CSS viewport (e.g. 1024×768 for a 9.7" 4:3 tablet,
devicePixelRatio 1) to iterate faster, but always confirm on the device: Android system fonts and
WebView versions differ.

## 7. Updating later

Copy the new `home-panel.js`, then reload the tablet (`button.<tablet>_load_start_url` or a tap on
reload). The loader guarantees the fresh file is used.
