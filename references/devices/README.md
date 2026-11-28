# Device profiles

The same panel runs anywhere, but a wall tablet decides almost every practical trade-off: viewport,
how much glass/blur/3D the GPU can take, whether the screen sleeps, which fonts render, whether a Wake
Lock is available. Pick a profile right after the initial questions and apply its config preset.

## Available profiles

| Device | Profile | Verdict |
|---|---|---|
| Samsung Galaxy Tab A 9.7 (SM-T550/T555), Fully Kiosk | `samsung-galaxy-tab-a-9.7.md` + `assets/presets/galaxy-tab-a-9.7.yaml` | Field-tested end to end |
| Other devices | write a profile from the template below | — |

## Quick notes for common kiosks (not field-tested — verify on the device)

- **iPad (Safari / Guided Access / kiosk apps)**: Wake Lock works only over https (Nabu Casa or a
  reverse proxy); Safari renders SF natively; plenty of GPU for blur and the 3D plan. 4:3 at
  1024×768 (older) up to 1180×820 CSS px. Use `performance: "full"`, keep `keepAwake`.
- **Amazon Fire HD 8/10 (Fully Kiosk)**: Android-based, weak GPUs on older models → treat like the
  Galaxy Tab A profile (lite mode, image plan, drawer). Fire HD 10 is 1280×800 CSS px at DPR 1.5.
- **Recent Android tablets (Android 11+, 3 GB+ RAM)**: `performance: "auto"` stays in full mode;
  Wake Lock needs https; otherwise the blank-video keep-awake still works.
- **Wall-mounted displays running HA's Companion app**: the app's own "keep screen on" setting
  usually works; disable the panel's `keepAwake` if it conflicts.

## Profile template

Copy into `references/devices/<vendor>-<model>.md` once you have tested on a device:

```markdown
# <Device name> (<model codes>)
- Screen / CSS viewport / DPR / orientation:
- OS + browser engine (WebView version if known):
- CPU / GPU / RAM:
- Kiosk app and HA integration (entities: screen switch, start URL button, screenshot image):
## Config preset
(panel_custom config: block or DEFAULT_CONFIG overrides)
## Layout notes
(breakpoints hit, what had to shrink/hide, fonts as rendered on the device)
## Known issues and fixes
(screen timeout, cache, autoplay, performance numbers measured)
## Verified
(what was checked on the real device, how — e.g. image.<tablet>_screenshot)
```
