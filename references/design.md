# Design: discovery, concepts, layout, floor plan

## Contents
1. Discovery
2. Concepts before code
3. Visual language
4. Layout for a wall tablet
5. Floor plan options
6. Calibrating the image plan and lamps
7. Typography

## 1. Discovery

Read the home before proposing anything:

- **Entities**: render `scripts/inventory.jinja` (MCP `render_template`, or Developer tools › Template).
  Templates have a ~16 KB output cap — keep queries per domain/area.
- **Existing dashboards**: open them in a browser (sidebar views, picture-elements floor plans, kiosk
  plugins such as Wallpanel in `lovelace_resources`). Read `.storage/lovelace.<dashboard>` if you have
  file access: it reveals the floor-plan image path (`"image": "local/…"`) and behaviours to preserve
  (e.g. `keep_screen_on_time`, Immich albums already used by Wallpanel).
- **The tablet**: model, resolution, orientation (`sensor.<tablet>_screen_orientation`), kiosk app.
- **Data sanity**: radiator TRVs report the valve temperature (often 27–29 °C next to the radiator);
  prefer room thermometers for display. Check what a "consumption" total really covers (power sensors
  only, or a whole-home meter in the Energy config `energy_sources`).

Flag useful findings to the user (offline climate entities, high humidity, misleading sensors).

## 2. Concepts before code

Show 2–3 distinct concepts as quick mockups (inline visual or a design canvas), using real room names
and live values, e.g. floor-plan-first / ambient room tiles / status-first command centre. Let the user
mix them; iterate on look (background, palette, glass) before writing the panel. Ask what the tablet is
mostly for (glance on the way out, control, night use) — it decides what leads.

## 3. Visual language (what worked)

- Liquid glass: translucent panels (`rgba(255,255,255,.09)` night / `.42` day), 1 px light border,
  inner top highlight, soft shadow, `backdrop-filter` blur 28 px when the device can afford it.
- Background: Nord palette (slate `#2E3440` night, snow `#ECEFF4` day) with large soft colour orbs drawn
  as `radial-gradient`s — never `filter: blur()` on huge elements (very expensive on old GPUs).
- Accent meaning: warm gold (`#EBCB8B`) = light on; frost blue (`#88C0D0`/`#5E81AC`) = shutters, selection;
  sage = home/ok; terracotta = warnings.
- Automatic day/night theme from `sun.sun`, with a manual lock button.
- Popups and drawers that sit over busy content must be near-opaque (≈96%) with a dark scrim:
  translucent glass is only legible over smooth backgrounds or with strong blur.
- Motion: spring press + ripple, glow when a light turns on, pulse while waiting for HA's confirmation,
  staggered entrance of the room panel. Respect `prefers-reduced-motion`.

## 4. Layout for a wall tablet

Grid: status rail (clock, weather, people, alarm, "worth checking", consumption) | floor plan | room
panel; scene bar along the bottom. On 4:3 tablets (~1024×768) the plan gets squeezed between two
columns, so:

- Use the room panel as a **drawer** that slides over the plan when a room is tapped (✕, tap again,
  tap empty plan, or idle timeout closes it) — the plan roughly doubles in size.
- Add a breakpoint (≈900–1180 px) with tighter padding, a narrower rail, chips on one line (overflow
  hidden instead of wrapping), scene buttons with the icon above the label.
- Lock the panel to the viewport height (`height: 100dvh` with a `100vh` fallback); scroll inside the
  room panel, never the page — otherwise the scene bar falls off screen when HA's sidebar is visible.
- Touch targets ≥ 44 px.

## 5. Floor plan options

- **Image plan (recommended)**: the user's top-down render (often already used by a picture-elements
  card). Generate `plan.jpg`, `plan-night.jpg`, `plan-lit.jpg` with `scripts/make_plan_images.py`.
  Rooms are SVG tap areas with glass labels (name + temperature); shutters are coloured strokes on the
  outer walls; lamps that are on reveal `plan-lit` as radial pools clipped to their room (realistic
  light, cheap: redrawn only when a lamp changes).
- **CSS 3D plan**: rooms as `preserve-3d` boxes with glass walls (`plan3d: {tilt, spin, wallHeight}`),
  labels billboarded upright. Looks great on desktops, heavy on old tablets — offer the image plan there.
- **Plain SVG blocks**: fallback when there is no render.

## 6. Calibrating the image plan and lamps

Coordinates are in a 900-wide space with the render's aspect ratio (900×641 in the template).
1. Make a 900-wide preview of the render and look at it; read room rectangles (`area`) and window
   segments (`covers[].at`, on the outer wall line) from it.
2. Place each lamp where the fixture really is (`lamps: { entity: [x, y, radius] }`): ceiling light at
   the room centre, sofa lamp by the sofa, island/table lights over the island/table, plug-in lamps or a
   tree in their corner. Radius ≈ 0.6–0.8 × the room's longer side for ceiling lights.
3. Check with `make_plan_images.py --preview lamps.json`, then in the browser by temporarily faking
   states (override `_s()` in the console) — never toggle the user's real lights to test visuals.
4. The SVG viewBox can crop empty margins (template: `40 0 830 641`).

## 7. Typography

Users tend to want "Apple-like": use `-apple-system, BlinkMacSystemFont, "SF Pro …"` first (real SF on
Apple devices) and Inter with the optical-size axis (`Inter:opsz,wght@14..32,200..700`) elsewhere —
at display sizes it becomes "Inter Display", close to SF Pro. Thin (200–300) tabular numerals for the
clock and temperatures, semibold titles, sentence-case grey section labels. Decorative serifs
(e.g. Fraunces) were rejected as "ugly" for this use; hairline serifs (Playfair) also break on
low-density screens.
