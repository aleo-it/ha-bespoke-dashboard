# ha-bespoke-dashboard

**Not a theme, not a card pack, nothing to install and configure.** This is an agent skill that
designs and builds a Home Assistant dashboard **made to measure for one home**: your devices, your
rooms, your floor plan, your wall tablet, your habits.

The agent looks at what you actually have, proposes concepts with your real rooms and values,
iterates on the look with you, then writes and deploys the dashboard. Two homes using this skill
should end up with two different dashboards.

What it produces is a full-screen Home Assistant **custom panel**: one web component with no build
step and no Lovelace cards. It keeps HA's login, live state and services, so the design has no
limits.

The bundled panel is a **starting point, not the product**. It is a working, generic version of a
dashboard built and refined on a real wall tablet. It shows one direction:
- liquid glass in a Nord palette, with day and night themes from `sun.sun`;
- a status rail, a live floor plan, a room drawer and a scene bar.

The agent reshapes it around your home, and changes the style entirely if you want something else.
The references collect what that first build taught.

## What the agent does with it

1. **Asks four questions:**
   - which device will show the dashboard;
   - what floor plan you have (a render, a quick draft, or none);
   - which extras you want;
   - how it can reach HA's `/config`.
2. **Discovers your home.** It reads entities, areas and the current dashboards through an HA MCP
   server, the API or a browser.
3. **Proposes 2–3 visual concepts** using your real rooms, and iterates with you on the look.
4. **Builds the panel from the template.** It edits only the config block and applies the device
   profile.
5. **Deploys it.** Files go to `/config/www`, a `panel_custom` entry goes into `configuration.yaml`,
   the config is checked, and the agent asks before restarting HA. If you want, it also sets the
   kiosk's start URL.
6. **Verifies it** on the real device, without pressing real controls.

## What the starting template already handles

- Floor plan, in either form:
  - an image plan with simulated lighting: warm light pools per lamp, clipped to each room;
  - a CSS 3D plan.
- Rooms open from the plan in a drawer:
  - lights, covers, climate and plug-in lamps;
  - long-press opens HA's more-info dialog.
- A status rail with people, weather, open windows, hazards and the alarm. Arming takes a double
  tap.
- A consumption detail view that sums all power sensors.
- A camera grid with live streams, for RTSP and Reolink cameras.
- An Immich photo screensaver that pulls an album through HA's Immich integration. Photos that
  don't fill the screen get glassy side fills, and the screensaver closes on the first touch.
- A keep-awake mode for Android kiosks served over plain http.
- A lite mode for old tablets, selected automatically.
- HA's sidebar is hidden, and a ☰ button opens it.
- Redraws are gated by a watch list, and a cache-busting loader means a reload is enough after each
  deploy.

## Repository layout

```
SKILL.md                      workflow the agent follows (entry point)
assets/
  panel/home-panel.js         the panel web component: edit DEFAULT_CONFIG only
  panel/home-loader.js        cache-busting loader referenced by panel_custom
  presets/galaxy-tab-a-9.7.yaml   field-tested panel_custom config for that tablet
  example-house.json          sample room description for the floor-plan drafter
scripts/
  inventory.jinja             compact HA inventory (paste into a template renderer)
  draft_plan.py               rooms in metres → plan.svg + aligned panel config (levels 1–3)
  make_plan_images.py         top-down render → day, night and lit plan images
  make_awake_video.sh         tiny blank looping video for keep-awake (needs ffmpeg)
references/
  design.md                   visual language, tablet layout, floor plan, typography
  deployment.md               /config access, panel_custom, restart, kiosk start URL
  immich.md                   Immich API key, integration, album screensaver
  cameras.md                  RTSP / Reolink, live streams inside a custom panel
  floorplan-draft.md          from a quick draft to an enhanced plan or a real render
  pitfalls.md                 real bugs and their fixes
  devices/                    device profiles + template for new ones
```

## Install

**With the [skills CLI](https://github.com/vercel-labs/skills)**: one command that works for Claude
Code, Cursor, Codex and other agents.

```bash
npx skills add aleo-it/ha-bespoke-dashboard
```

Options:
- add `-g` to install for your user instead of the current project;
- add `-a claude-code` (or another agent) to skip the agent prompt.

**By hand (Claude Code).** Clone the repo into a skills folder: your personal one, or
`.claude/skills/` inside a project.

```bash
git clone https://github.com/aleo-it/ha-bespoke-dashboard ~/.claude/skills/ha-bespoke-dashboard
```

**Claude apps (claude.ai / desktop).** Zip the folder, or use a `.skill` release, and upload it in
Settings › Capabilities › Skills.

Then ask something like *"make me a nice Home Assistant dashboard for my hallway tablet"*.

## Requirements

- Home Assistant with access to `/config`, through Samba, SSH or a file editor add-on, or by copying
  files by hand.
- Optional:
  - an HA MCP server, or a long-lived token, for discovery;
  - Python 3 with Pillow and numpy, for `make_plan_images.py`;
  - ffmpeg, for the keep-awake clip;
  - Node, for `node --check`.
- For the screensaver: Immich, plus HA's Immich integration.
- For kiosk control: Fully Kiosk Browser, plus HA's Fully Kiosk integration.

## Device profiles

| Device | Status |
|---|---|
| Samsung Galaxy Tab A 9.7 (SM-T550/T555), Fully Kiosk | Field-tested; ready preset |
| iPad, Fire HD, recent Android, Companion-app displays | Notes only. Not field-tested |

After testing on a new device, add a profile with the template in `references/devices/README.md`.
Contributions are welcome.

## Safety notes

The skill tells the agent to:
- ask before restarting Home Assistant;
- never enter API keys or passwords: you create the Immich key and add the integration yourself;
- never toggle real lights, covers, locks or the alarm to test visuals.

## Status

The template is used daily on a Galaxy Tab A 9.7. Not verified:
- other devices;
- the CSS 3D plan on slow hardware;
- live camera streams on every camera brand.

## License

MIT — see [LICENSE](LICENSE).
