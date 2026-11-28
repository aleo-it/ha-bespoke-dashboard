# Floor plan: from a quick draft to an enhanced plan

Use this when the user has no top-down render (or wants to start simple). The agent draws the plan,
so every room area, window and lamp position comes out already aligned with the panel — no manual
calibration.

## 1. Collect the layout (ask, don't guess)

Any of these works; ask for the easiest one the user has:
- a photo/screenshot of a floor plan (estate-agent plan, building permit, a phone app export) — read
  room positions and sizes from it;
- a hand sketch with rough sizes;
- a spoken list: "living room 6×4 m bottom left, kitchen to its right 4×6…".

Map it to `assets/example-house.json`'s format: rooms in metres from the top-left corner, with doors,
windows (attach the HA cover entity of each shutter), lamps (entity + where the fixture is) and, for
level 3, furniture. Map HA areas → rooms using the inventory; ask about ambiguous ones.

## 2. Draft → confirm → enhance

```bash
python3 scripts/draft_plan.py house.json out/ --level 1   # floors + walls: confirm layout & proportions
python3 scripts/draft_plan.py house.json out/ --level 2   # + doors, windows (shutters)
python3 scripts/draft_plan.py house.json out/ --level 3   # + floor materials, furniture silhouettes
```

Show each level (render the SVG in a browser or as an inline visual) and fix positions before going
on. Level 1 is a 30-second check that saves rework; level 3 is what goes on the wall.

## 3. Wire it into the panel

- Copy `out/plan.svg` to `/config/www/home-panel/plan.svg` and set `planImage` to it.
- From `out/plan-config.json`: set `planSize` to `[900, H]` and `planViewBox` to its `viewBox`; copy
  each room's `area`, `covers` (`at`) and `lamps` into `DEFAULT_CONFIG.rooms`.
- Leave `planNight` / `planLit` unset: the panel derives the night look and warm light pools from the
  plan with CSS filters. (For a raster render use `make_plan_images.py` instead.)

## 4. Further enhancement (optional)

- Replace the draft with a real render later (Sweet Home 3D, Planner 5D, an architect's plan): export a
  top-down image, run `make_plan_images.py`, and recalibrate areas (references/design.md §6).
- Tweak colours per material in `FLOOR` inside `draft_plan.py` to match the real floors.
- Add furniture only where it helps orientation (beds, sofa, table, kitchen run); clutter hurts at
  tablet size.
