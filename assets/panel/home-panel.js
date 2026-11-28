/*
 * home-panel — a full-screen Home Assistant custom panel for a wall tablet.
 * Liquid-glass look on a Nord palette, automatic day/night theme (sun.sun),
 * live floor plan with simulated lighting, room drawer, scenes, cameras,
 * Immich photo screensaver, keep-awake and a lite mode for slow tablets.
 *
 * No build step: copy to /config/www/home-panel/ and register it with panel_custom
 * through home-loader.js (see the skill's references/deployment.md).
 *
 * EVERYTHING HOME-SPECIFIC LIVES IN DEFAULT_CONFIG BELOW. Replace the example entity ids,
 * room names and plan coordinates with the ones discovered in the target Home Assistant.
 * Any key can also be overridden from configuration.yaml (panel_custom → config:).
 */

let LOCALE; // set from config.locale; undefined = browser language

const DEFAULT_CONFIG = {
  locale: "en-GB",
  title: "Home",
  alarm: "alarm_control_panel.home",            // optional
  weather: "weather.home",
  sun: "sun.sun",
  excludePersons: [],                           // person.* entities that are not people (e.g. a kiosk user)
  defaultRoom: "living",
  idleResetSeconds: 120,                        // room drawer closes / resets after this much inactivity
  // Keep the screen on while the panel is open (native Wake Lock on https,
  // otherwise a tiny blank looping video — Android WebViews over http need this).
  keepAwake: true,
  keepAwakeVideo: "/local/home-panel/awake.mp4",
  performance: "auto",                          // "auto" = lite on slow tablets; or "lite" / "full"
  hideSidebar: true,                            // hide HA's sidebar while the panel is open; ☰ button reopens it
  // Floor plan: plan3d=false uses the image plan below; plan3d={tilt,spin,wallHeight} draws a CSS 3D plan.
  plan3d: false,
  // Room panel: "drawer" slides over the plan when a room is tapped, "docked" is always visible,
  // "auto" = drawer up to 1180 px wide.
  sheetMode: "auto",
  // Image floor plan (a top-down render or a drafted SVG). Room coordinates are in a space 900 wide;
  // set planSize/planViewBox to match the image (draft_plan.py prints both).
  planImage: "/local/home-panel/plan.jpg",       // a render (jpg/png) or a drafted plan.svg (scripts/draft_plan.py)
  planSize: [900, 641],                          // coordinate space of the plan: width 900, height = 900 × aspect
  planViewBox: "40 0 830 641",                   // visible part of the plan (crop empty margins); draft_plan.py prints it
  // Simulated lighting: a night version of the render and a warm-lit version (scripts/make_plan_images.py).
  // Each lamp that is on reveals the lit version as a soft pool clipped to its room.
  // Without these files (e.g. a drafted SVG plan) the panel derives both with CSS filters.
  planNight: "/local/home-panel/plan-night.jpg",
  planLit: "/local/home-panel/plan-lit.jpg",
  blur: 28,                                     // glass blur in px (0 = flat, cheaper)
  humidityAlert: 65,
  extraHumidity: [],                            // [{ entity: "sensor.closet_humidity", name: "Closet" }]
  washer: { state: "sensor.washer_machine_state", progress: "sensor.washer_progress", name: "Washer" },
  dryer: { state: "sensor.dryer_machine_state", progress: "sensor.dryer_progress", name: "Dryer" },
  vacuum: "vacuum.robot",
  // Photo screensaver from an Immich album through HA's Immich integration (media source).
  screensaver: {
    enabled: true,
    album: "Dashboard",                         // exact Immich album name; null = first album
    idleMinutes: 3,
    intervalSeconds: 20,
    nightDim: 0.6,
  },
  scenes: [
    { label: "Open blinds", icon: "up", service: "script.turn_on", entity: "script.open_all_covers" },
    { label: "Close blinds", icon: "down", service: "script.turn_on", entity: "script.close_all_covers" },
    { label: "Good night", icon: "moon", service: "scene.turn_on", entity: "scene.good_night" },
    { label: "Lights off", icon: "bulbOff", service: "light.turn_off", entity: "@allLights" },
    { label: "Photos", icon: "photo", open: "saver" },
    { label: "Cameras", icon: "cam", open: "cameras" },
  ],
  // One entry per physical camera; the first available entity is used.
  // live: true for RTSP/"generic" cameras that have no still-image URL (snapshots would time out).
  cameras: [
    { name: "Living room", live: true, entities: ["camera.living_room_rtsp", "camera.living_room_fluent"] },
    { name: "Kids room", live: true, entities: ["camera.kids_room_rtsp"] },
    { name: "Front door", entities: ["camera.front_door"] },
  ],
  // Rooms. rect = cell for the CSS 3D plan (260×225 units); area = room on the image plan (900×641 units).
  // lamps: { entity: [x, y, radius] } in image units — where each fixture really is, for the light pools.
  // covers[].line = 3D plan wall segment; covers[].at = segment on the image plan.
  // toggles with light: true (lamps on smart plugs, a Christmas tree…) count as lights.
  rooms: [
    {
      id: "bedroom", name: "Bedroom", short: "Bedroom", rect: [0, 0, 110, 75], area: [140, 25, 260, 196],
      lamps: { "light.bedroom_ceiling": [268, 128, 175] },
      temp: "sensor.bedroom_temperature", humidity: "sensor.bedroom_humidity",
      lights: ["light.bedroom_ceiling"],
      covers: [{ entity: "cover.bedroom_window", name: "Window", line: [-1, 14, -1, 34], at: [124, 60, 124, 110] }],
      climate: "climate.bedroom_radiator",
      toggles: [{ entity: "humidifier.bedroom_dehumidifier", name: "Dehumidifier" }],
      media: ["media_player.bedroom_tv"],
    },
    {
      id: "bathroom", name: "Bathroom", short: "Bath", rect: [113, 0, 36, 52], area: [410, 25, 112, 132], compact: true,
      lamps: { "light.bathroom_ceiling": [466, 92, 95] },
      temp: "sensor.bathroom_temperature", humidity: "sensor.bathroom_humidity",
      lights: ["light.bathroom_ceiling"],
      covers: [{ entity: "cover.bathroom_window", name: "Window", line: [118, -1, 144, -1], at: [440, 12, 500, 12] }],
      climate: "climate.bathroom_radiator",
    },
    {
      id: "hallway", name: "Hallway", short: "", rect: [113, 55, 36, 72], area: [410, 165, 112, 160], compact: true,
      lamps: { "light.hallway": [466, 245, 110] },
      temp: "sensor.hallway_temperature",
      lights: ["light.hallway"],
    },
    {
      id: "kids", name: "Kids room", short: "Kids", rect: [152, 0, 100, 75], area: [533, 25, 264, 196],
      lamps: { "light.kids_room_ceiling": [665, 122, 175] },
      temp: "sensor.kids_room_temperature", humidity: "sensor.kids_room_humidity",
      lights: ["light.kids_room_ceiling"],
      covers: [{ entity: "cover.kids_room_window", name: "Window", line: [253, 10, 253, 32], at: [812, 40, 812, 100] }],
      climate: "climate.kids_room_radiator",
      camera: "Kids room",
    },
    {
      id: "office", name: "Office", short: "Office", rect: [0, 78, 110, 50], area: [110, 232, 276, 150],
      lamps: { "light.office_ceiling": [250, 305, 165], "switch.office_floor_lamp": [150, 270, 95] },
      temp: "sensor.office_temperature", humidity: "sensor.office_humidity",
      lights: ["light.office_ceiling"],
      toggles: [{ entity: "switch.office_floor_lamp", name: "Floor lamp", light: true }],
      covers: [{ entity: "cover.office_window", name: "Window", line: [-1, 86, -1, 120], at: [96, 255, 96, 335] }],
      climate: "climate.office_radiator",
      vacuum: true,
    },
    {
      id: "living", name: "Living room", short: "Living", rect: [0, 131, 182, 92], area: [110, 395, 410, 220],
      lamps: { "light.living_room_main": [315, 500, 215], "light.living_room_sofa": [235, 560, 140], "switch.christmas_tree": [140, 455, 110] },
      temp: "sensor.living_room_temperature", humidity: "sensor.living_room_humidity",
      lights: ["light.living_room_main", "light.living_room_sofa"],
      covers: [
        { entity: "cover.living_room_window", name: "Window", line: [-1, 142, -1, 172], at: [96, 425, 96, 495] },
        { entity: "cover.living_room_balcony", name: "Balcony", line: [-1, 180, -1, 212], at: [96, 515, 96, 595] },
      ],
      climate: "climate.living_room_thermostat",
      toggles: [
        { entity: "switch.christmas_tree", name: "Christmas tree", light: true },
        { entity: "fan.air_purifier", name: "Air purifier" },
      ],
      media: ["media_player.living_room_tv"],
      camera: "Living room",
    },
    {
      id: "kitchen", name: "Kitchen", short: "Kitchen", rect: [185, 121, 67, 102], area: [525, 335, 272, 235],
      lamps: { "light.kitchen_ceiling": [680, 385, 175], "light.kitchen_island": [745, 405, 130], "light.kitchen_table": [620, 490, 150] },
      temp: "sensor.kitchen_temperature", humidity: "sensor.kitchen_humidity",
      lights: ["light.kitchen_island", "light.kitchen_table", "light.kitchen_ceiling"],
      covers: [{ entity: "cover.kitchen_window", name: "Window", line: [253, 128, 253, 160], at: [812, 355, 812, 420] }],
      climate: "climate.kitchen_radiator",
      toggles: [{ entity: "fan.kitchen_hood", name: "Extractor fan" }],
      media: ["media_player.kitchen_tv"],
    },
  ],
};

const WEATHER_TXT = {
  "clear-night": "Clear", cloudy: "Cloudy", exceptional: "Exceptional", fog: "Fog", hail: "Hail",
  lightning: "Thunderstorm", "lightning-rainy": "Thunderstorm", partlycloudy: "Partly cloudy", pouring: "Heavy rain",
  rainy: "Rain", snowy: "Snow", "snowy-rainy": "Sleet", sunny: "Sunny", windy: "Windy", "windy-variant": "Windy",
};
const ALARM_TXT = {
  disarmed: "Alarm off", armed_away: "Alarm armed", armed_home: "Armed (home)", armed_night: "Armed (night)",
  armed_vacation: "Armed (vacation)", armed_custom_bypass: "Alarm armed", arming: "Arming…", pending: "Pending…",
  triggered: "ALARM TRIGGERED", disarming: "Disarming…",
};
const VACUUM_TXT = { docked: "docked", cleaning: "cleaning", returning: "returning", paused: "paused", idle: "idle", error: "error" };

const P = {
  sun: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  cloud: '<path d="M7 18h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z"/>',
  rain: '<path d="M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 15z"/><path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
  bulbOff: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/><path d="M4 4l16 16"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="2"/>',
  cam: '<rect x="3" y="7" width="13" height="10" rx="2"/><path d="M16 11l5-3v8l-5-3z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  minus: '<path d="M6 12h12"/>',
  plus: '<path d="M6 12h12M12 6v12"/>',
  robot: '<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  home: '<path d="M4 11l8-7 8 7v9H4z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
};
const icon = (name, size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ""}</svg>`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => { const n = parseFloat(v); return Number.isFinite(n) ? n : null; };
const fmt1 = (n) => (n == null ? "–" : n.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const fmt0 = (n) => (n == null ? "–" : Math.round(n).toLocaleString(LOCALE));
const isOn = (st) => !!st && ["on", "open", "playing", "heat", "cool", "cleaning"].includes(st.state);
const unavailable = (st) => !st || st.state === "unavailable" || st.state === "unknown";

const STYLE = `
:host{display:block;height:100vh;height:100dvh;--blur:28px;--display:-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,system-ui,sans-serif;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text",Inter,system-ui,"Segoe UI",sans-serif;font-optical-sizing:auto;font-feature-settings:"cv11","ss01";-webkit-font-smoothing:antialiased}
:host([theme=night]){--bg:#2E3440;--fg:#ECEFF4;--fg2:rgba(236,239,244,.72);--glass:rgba(255,255,255,.09);--glass-b:rgba(255,255,255,.20);--hi:rgba(255,255,255,.45);--btn:rgba(255,255,255,.10);--btn-b:rgba(255,255,255,.18);--btn-h:rgba(255,255,255,.18);--sheet:rgba(255,255,255,.12);--room:rgba(255,255,255,.07);--room-b:rgba(255,255,255,.28);--room-sel:rgba(136,192,208,.16);--dot:rgba(255,255,255,.4);--gold:#EBCB8B;--gold-t:#EBCB8B;--gold-fill:rgba(235,203,139,.20);--frost:#88C0D0;--frost-off:rgba(136,192,208,.28);--sage-t:#A3BE8C;--warn-bg:rgba(208,135,112,.20);--warn-b:rgba(208,135,112,.55);--shadow:rgba(20,24,32,.35);--track:rgba(255,255,255,.15);--solid:rgba(46,52,64,.96);--scrim:rgba(20,24,32,.55);--pill:rgba(46,52,64,.78);--pill-b:rgba(255,255,255,.22);--wall-a:rgba(255,255,255,.26);--wall-b:rgba(255,255,255,.05);--wall-e:rgba(255,255,255,.55);--floor:rgba(255,255,255,.08);--floor-b:rgba(255,255,255,.22);--o1:#88C0D0;--o2:#5E81AC;--o3:#A3BE8C;--o4:#D8DEE9;--p1:.55;--p2:.6;--p3:.28;--p4:.18}
:host([theme=day]){--bg:#ECEFF4;--fg:#2E3440;--fg2:rgba(46,52,64,.70);--glass:rgba(255,255,255,.42);--glass-b:rgba(255,255,255,.80);--hi:rgba(255,255,255,.95);--btn:rgba(255,255,255,.50);--btn-b:rgba(255,255,255,.85);--btn-h:rgba(255,255,255,.75);--sheet:rgba(255,255,255,.55);--room:rgba(255,255,255,.55);--room-b:rgba(46,52,64,.18);--room-sel:rgba(94,129,172,.16);--dot:rgba(46,52,64,.3);--gold:#C9A24E;--gold-t:#7A5C14;--gold-fill:rgba(235,203,139,.40);--frost:#5E81AC;--frost-off:rgba(94,129,172,.25);--sage-t:#4F6B3E;--warn-bg:rgba(208,135,112,.22);--warn-b:rgba(208,135,112,.6);--shadow:rgba(76,86,106,.16);--track:rgba(46,52,64,.12);--solid:rgba(248,249,251,.97);--scrim:rgba(46,52,64,.32);--pill:rgba(255,255,255,.86);--pill-b:rgba(46,52,64,.12);--wall-a:rgba(255,255,255,.75);--wall-b:rgba(255,255,255,.25);--wall-e:rgba(255,255,255,.95);--floor:rgba(255,255,255,.5);--floor-b:rgba(46,52,64,.14);--o1:#C9DCE3;--o2:#E5D9C3;--o3:#B8C9A9;--o4:#E8DCC4;--p1:.85;--p2:.8;--p3:.85;--p4:.7}
*{box-sizing:border-box}
button{font:inherit;color:inherit}
.root{position:relative;height:100%;overflow:hidden;background:var(--bg);color:var(--fg);transition:background .6s,color .6s}
.orb{position:absolute;border-radius:50%;pointer-events:none;transition:background .6s,opacity .6s}
.o1{left:-400px;top:-420px;width:1080px;height:1080px;background:radial-gradient(closest-side,var(--o1),transparent);opacity:var(--p1)}
.o2{right:-380px;top:-140px;width:1060px;height:1060px;background:radial-gradient(closest-side,var(--o2),transparent);opacity:var(--p2)}
.o3{left:20%;bottom:-540px;width:1100px;height:1000px;background:radial-gradient(closest-side,var(--o3),transparent);opacity:var(--p3)}
.o4{left:55%;top:-460px;width:860px;height:820px;background:radial-gradient(closest-side,var(--o4),transparent);opacity:var(--p4)}
.layout{position:relative;height:100%;min-height:0;padding:clamp(12px,2.2vw,28px);display:grid;grid-template-columns:clamp(240px,23vw,300px) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:clamp(12px,1.6vw,20px)}
.g{background:var(--glass);backdrop-filter:blur(var(--blur)) saturate(170%);-webkit-backdrop-filter:blur(var(--blur)) saturate(170%);border:1px solid var(--glass-b);box-shadow:inset 0 1px 0 var(--hi),inset 0 -1px 0 rgba(255,255,255,.06),0 24px 60px var(--shadow)}
.b{background:var(--btn);border:1px solid var(--btn-b);box-shadow:inset 0 1px 0 var(--hi);cursor:pointer;transition:background .2s,transform .1s,border-color .2s;-webkit-tap-highlight-color:transparent}
.b:hover{background:var(--btn-h)}
.b:active{transform:scale(.97)}
.b.on{background:var(--gold-fill);border-color:var(--gold);box-shadow:inset 0 1px 0 var(--hi),0 0 24px rgba(235,203,139,.22)}
.b.done{border-color:var(--sage-t)}
.mut{color:var(--fg2)}
aside{position:relative;border-radius:32px;padding:clamp(18px,2vw,28px);display:flex;flex-direction:column;gap:18px;min-height:0;min-width:0;overflow-x:hidden;overflow-y:auto}
.clock{font-size:clamp(48px,5.2vw,76px);font-weight:300;line-height:.95;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.row{display:flex;align-items:center;gap:10px}
.weather{display:flex;align-items:center;gap:12px}
.weather svg{color:var(--gold);flex:none}
.wt{font-size:20px;font-weight:500}
.person{display:flex;align-items:center;gap:10px;font-size:15px}
.avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-weight:500;border:1px solid var(--glass-b);background:rgba(136,192,208,.35);overflow:hidden;flex:none}
.avatar img{width:100%;height:100%;object-fit:cover}
.person .st{margin-left:auto;font-size:13px}
.home{color:var(--sage-t)}
.alarm{border-radius:18px;padding:14px 16px;display:flex;align-items:center;gap:10px;font-size:15px;text-align:left;min-height:52px}
.alarm .act{margin-left:auto;font-size:13px;color:var(--fg2)}
.alarm.armed{border-color:var(--frost)}
.alarm.triggered{background:rgba(191,97,106,.45);border-color:#BF616A}
.label{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--fg2)}
.alerts{display:flex;flex-direction:column;gap:8px}
.alert{border-radius:14px;padding:11px 14px;font-size:14px;background:var(--btn);border:1px solid var(--btn-b)}
.alert.warn{background:var(--warn-bg);border-color:var(--warn-b)}
.stats{margin-top:auto;display:flex;justify-content:space-between;align-items:end;gap:8px}
.stat .v{font-size:26px;font-weight:300}
.stat .k{font-size:12px;color:var(--fg2)}
.theme{position:absolute;top:16px;right:16px;width:44px;height:44px;border-radius:50%;display:grid;place-items:center}
main{border-radius:32px;padding:clamp(14px,1.6vw,22px);display:flex;gap:clamp(12px,1.6vw,20px);min-width:0;min-height:0}
.planwrap{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px;min-height:0}
.head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.head h1{margin:0 auto 0 0;font-size:26px;font-weight:500}
.chip{font-size:13px;padding:7px 12px;border-radius:999px;background:var(--btn);border:1px solid var(--btn-b)}
svg.plan{width:100%;flex:1;min-height:0}
.pimg{transition:filter .6s}
:host([theme=day]) .pimg{filter:saturate(.55) brightness(1.04)}
:host([theme=night]) .pimg{filter:saturate(.4) brightness(.55) contrast(1.05)}
.ro{cursor:pointer}
.ro .a{fill:rgba(0,0,0,0);stroke:none;rx:10px;transition:fill .35s,stroke .35s}
.ro.lit .a{fill:rgba(0,0,0,0);stroke:none}
.ro .a{pointer-events:all}
.pimg.raw{filter:none!important}
.lightpool{pointer-events:none;transition:opacity .6s ease}
.lightpool.litfx{filter:sepia(.35) saturate(1.3) brightness(1.12)}
.ro.sel .a{stroke:var(--frost);stroke-width:5}
.ro.sel:not(.lit) .a{fill:var(--room-sel)}
.ro:active .a{fill:rgba(136,192,208,.22)}
.ro .gl{opacity:0;transition:opacity .5s}
.ro.lit .gl{opacity:1}
.ro .pill{fill:var(--pill);stroke:var(--pill-b);stroke-width:1.5}
.ro .pn{fill:var(--fg2);font-size:16px;font-weight:500;letter-spacing:-.01em}
.ro.lit .pn{fill:var(--gold-t)}
.ro .pt{fill:var(--fg);font-size:27px}
.ro .pd{fill:var(--dot)}
.ro.lit .pd{fill:var(--gold)}
.wmark{stroke-width:9;stroke-linecap:round;pointer-events:none}
.planbox{position:relative;flex:1;min-height:0;perspective:1700px;perspective-origin:55% 25%;overflow:visible}
.world{position:absolute;left:50%;top:50%;transform-style:preserve-3d;transform-origin:50% 50%;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.world *{transform-style:preserve-3d}
.r3{position:absolute;cursor:pointer}
.r3 .fl{position:absolute;inset:0;border-radius:10px;background:var(--floor);border:1px solid var(--floor-b);transition:background .4s,border-color .4s,box-shadow .4s}
.r3.lit .fl{background:var(--gold-fill);border-color:var(--gold);box-shadow:inset 0 0 60px rgba(235,203,139,.35)}
.r3.sel .fl{border-color:var(--frost);border-width:2px}
.r3.sel:not(.lit) .fl{background:var(--room-sel)}
.r3:active .fl{filter:brightness(1.15)}
.r3 .w{position:absolute;pointer-events:none;border:0 solid var(--wall-e)}
.r3 .w.n,.r3 .w.s{left:0;width:100%;height:var(--wh);transform-origin:0 0;transform:rotateX(90deg);background:linear-gradient(to bottom,var(--wall-a),var(--wall-b));border-bottom-width:1px}
.r3 .w.n{top:0}.r3 .w.s{top:100%}
.r3 .w.o,.r3 .w.e{top:0;height:100%;width:var(--wh);transform-origin:0 0;transform:rotateY(-90deg);background:linear-gradient(to right,var(--wall-a),var(--wall-b));border-right-width:1px}
.r3 .w.o{left:0}.r3 .w.e{left:100%}
.r3.lit .w{background:linear-gradient(to bottom,rgba(235,203,139,.45),rgba(235,203,139,.06))}
.r3.lit .w.o,.r3.lit .w.e{background:linear-gradient(to right,rgba(235,203,139,.45),rgba(235,203,139,.06))}
.r3 .glow{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:10px;pointer-events:none;opacity:0;background:radial-gradient(circle at var(--gx,70%) var(--gy,25%),rgba(255,214,140,.55),rgba(255,214,140,0) 60%);transition:opacity .5s}
.r3.lit .glow{opacity:1}
.lab{position:absolute;left:50%;top:50%;pointer-events:none;text-align:center;white-space:nowrap;transform:translate(-50%,-50%) translateZ(calc(var(--wh) * 1.1)) rotateZ(calc(var(--spin) * -1)) rotateX(calc(var(--tilt) * -1))}
.lab .n{font-size:13px;color:var(--fg2);letter-spacing:.02em}
.lab .t{font-size:var(--ts,28px);font-weight:300;color:var(--fg);line-height:1.05;text-shadow:0 1px 8px var(--bg)}
.r3.lit .lab .n{color:var(--gold-t)}
.lab .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--dot);margin-left:6px;vertical-align:2px}
.r3.lit .lab .dot{background:var(--gold);box-shadow:0 0 10px 3px rgba(235,203,139,.7)}
.win3d{position:absolute;pointer-events:none;border-radius:2px}
.win3d.v{width:calc(var(--wh) * .85);transform-origin:0 0;transform:rotateY(-90deg) translateZ(1px)}
.win3d.h{height:calc(var(--wh) * .85);transform-origin:0 0;transform:rotateX(90deg) translateZ(-1px)}
.room{cursor:pointer}
.room rect{fill:var(--room);stroke:var(--room-b);stroke-width:.8;transition:fill .3s,stroke .3s}
.room.lit rect{fill:var(--gold-fill);stroke:var(--gold);stroke-width:1.2}
.room.sel rect{stroke:var(--frost);stroke-width:1.6}
.room.sel:not(.lit) rect{fill:var(--room-sel)}
.room .rn{fill:var(--fg2);font-size:7.5px}
.room.lit .rn{fill:var(--gold-t)}
.room .rt{fill:var(--fg);font-weight:300}
.room .bulb{fill:var(--dot)}
.room.lit .bulb{fill:var(--gold)}
.win{stroke-width:2.8;stroke-linecap:round;cursor:pointer}
.hint{font-size:12px;color:var(--fg2)}
.sheet{width:clamp(250px,24vw,300px);flex:none;border-radius:26px;padding:20px;display:flex;flex-direction:column;gap:10px;background:var(--sheet);overflow:auto;min-height:0}
.sheet h2{margin:0;font-size:20px;font-weight:500}
.big{font-size:48px;font-weight:300;line-height:1;cursor:pointer}
.ctl{border-radius:16px;padding:12px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:15px;min-height:48px;text-align:left;width:100%}
.ctl .s{font-size:13px;color:var(--fg2)}
.ctl.on .s{color:var(--gold-t)}
.box{border-radius:16px;padding:12px 14px;background:var(--btn);border:1px solid var(--btn-b);box-shadow:inset 0 1px 0 var(--hi)}
.cover-row{display:flex;align-items:center;gap:6px;margin-top:8px}
.cover-row input{flex:1;accent-color:var(--frost);min-width:0}
.rnd{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;flex:none;padding:0}
.climate{display:flex;align-items:center;gap:8px}
.camimg{width:100%;border-radius:14px;display:block;aspect-ratio:16/9;object-fit:cover;background:var(--track);cursor:pointer}
nav{grid-column:1/3;border-radius:28px;padding:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}
nav .b{border-radius:20px;font-size:16px;min-height:60px;display:flex;align-items:center;justify-content:center;gap:10px}
.overlay{position:absolute;inset:0;z-index:5;padding:clamp(12px,2.2vw,28px);display:flex}
.overlay[hidden]{display:none}
.cams{flex:1;border-radius:32px;padding:20px;display:flex;flex-direction:column;gap:14px;min-height:0}
.camgrid{flex:1;display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px;overflow:auto;align-content:start}
.camtile{border-radius:18px;overflow:hidden;position:relative;padding:0;border:1px solid var(--btn-b);background:var(--track);cursor:pointer}
.camtile img{width:100%;aspect-ratio:16/9;object-fit:cover;display:block}
.camtile span{position:absolute;left:10px;bottom:10px;font-size:13px;padding:4px 10px;border-radius:999px;background:rgba(46,52,64,.55);color:#ECEFF4}
.camfull{flex:1;border-radius:18px;overflow:hidden;min-height:0;display:flex;align-items:center;justify-content:center;background:#000}
.camfull > *{width:100%;max-height:100%;object-fit:contain}
.toast{position:absolute;left:50%;bottom:120px;transform:translateX(-50%);padding:10px 18px;border-radius:999px;font-size:14px;z-index:9;transition:opacity .3s;pointer-events:none}
.toast[hidden]{display:block;opacity:0}
/* --- animations --- */
.b{position:relative;overflow:hidden;transition:background .25s,border-color .25s,box-shadow .35s,transform .45s cubic-bezier(.34,1.56,.64,1)}
.b.theme{position:absolute}
.b:hover{transform:translateY(-1px)}
.b:active{transform:scale(.95);transition-duration:.08s}
.rip{position:absolute;border-radius:50%;pointer-events:none;width:12px;height:12px;margin:-6px 0 0 -6px;background:var(--hi);opacity:.55;animation:rip .6s cubic-bezier(.2,.7,.3,1) forwards}
@keyframes rip{to{transform:scale(var(--rs,30));opacity:0}}
.b.on{animation:glow .6s ease-out}
@keyframes glow{0%{box-shadow:inset 0 1px 0 var(--hi),0 0 0 0 rgba(235,203,139,.6)}100%{box-shadow:inset 0 1px 0 var(--hi),0 0 24px 2px rgba(235,203,139,.22)}}
.b.pending{animation:pend 1s ease-in-out infinite}
@keyframes pend{50%{border-color:var(--frost);box-shadow:inset 0 1px 0 var(--hi),0 0 18px rgba(136,192,208,.35)}}
.b.done{animation:okp .9s ease-out}
@keyframes okp{0%{box-shadow:0 0 0 0 rgba(163,190,140,.7)}100%{box-shadow:0 0 0 14px rgba(163,190,140,0)}}
.sheet.enter > *{animation:up .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--n,0) * 35ms)}
@keyframes up{from{opacity:0;transform:translateY(12px) scale(.98)}to{opacity:1;transform:none}}
.room rect{transform-box:fill-box;transform-origin:center;transition:fill .35s,stroke .35s,transform .4s cubic-bezier(.34,1.56,.64,1)}
.room:active rect{transform:scale(.96)}
.room.sel rect{animation:sel .6s ease-out}
@keyframes sel{0%{stroke-width:4}100%{stroke-width:1.6}}
.room .bulb{transition:r .3s,fill .3s}
.layout > *{animation:rise .7s cubic-bezier(.2,.8,.2,1) both}
.layout > main{animation-delay:.08s}.layout > nav{animation-delay:.16s}
@keyframes rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
.overlay.in .cams{animation:zoomin .45s cubic-bezier(.2,.8,.2,1)}
@keyframes zoomin{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
.camgrid .camtile{animation:up .45s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i,0) * 60ms)}
.camtile img{transition:transform .6s cubic-bezier(.2,.8,.2,1)}
.camtile:hover img{transform:scale(1.03)}
.camtile.off{display:flex;flex-direction:column;cursor:default;aspect-ratio:16/9}
.camoff{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--fg2);font-size:13px}
.camoff span{position:static;background:none;color:var(--fg2);padding:0}
.camfull > .mut{width:auto;color:#D8DEE9}
.camfull[hidden],.camgrid[hidden]{display:none}
.statbtn{background:none;border:0;padding:0;cursor:pointer;color:inherit;font:inherit}
/* Apple-style typography: SF on Apple devices, Inter (Display optical size) elsewhere */
.clock,.sclock,.big,.stat .v,.wt,.head h1,.sheet h2,.cams h2,.pcard h2,#powtotal,.lab .t,.ro .pt{font-family:var(--display);font-variant-numeric:tabular-nums}
.clock,.sclock{font-weight:200;letter-spacing:-.045em}
.big{font-weight:250;letter-spacing:-.035em}
.stat .v,#powtotal,.lab .t{font-weight:300;letter-spacing:-.02em}
.ro .pt{font-weight:500;letter-spacing:-.01em}
.head h1{font-weight:700;letter-spacing:-.02em}
.sheet h2,.cams h2,.pcard h2{font-weight:600;letter-spacing:-.015em}
.wt{font-weight:500;letter-spacing:-.01em}
.label{text-transform:none;letter-spacing:0;font-size:13px;font-weight:600;color:var(--fg2)}
.ctl,.chip,nav .b,.alarm,.alert,.person{letter-spacing:-.005em}
.ctl > span:first-child,nav .b span{font-weight:500}
/* popups: near-opaque surface + dark scrim, readable even without backdrop blur */
.overlay{background:var(--scrim)}
.overlay .cams,.overlay .pcard{background:var(--solid)!important;border-color:var(--glass-b)}
/* room panel as a drawer over the floor plan */
:host([drawer]) main{position:relative;overflow:hidden}
:host([drawer]) .sheet{position:absolute;top:10px;right:10px;bottom:10px;width:300px;z-index:3;background:var(--solid)!important;
  transform:translateX(calc(100% + 30px));transition:transform .38s cubic-bezier(.2,.8,.2,1);box-shadow:0 0 0 1px var(--glass-b),-18px 0 40px var(--shadow)}
:host([drawer]) .sheet.open{transform:none}
.shead{display:flex;align-items:center;gap:8px}
.shead h2{flex:1}
.sclose{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;padding:0;flex:none}
.statbtn .k{color:var(--frost)}
.overlay.in .pcard{animation:zoomin .45s cubic-bezier(.2,.8,.2,1)}
.pcard{flex:1;max-width:720px;margin:auto;max-height:100%;border-radius:32px;padding:22px;display:flex;flex-direction:column;gap:12px;min-height:0}
#powlist{overflow:auto;display:flex;flex-direction:column;gap:8px;min-height:0}
.prow{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) 72px;align-items:center;gap:12px;padding:10px 14px;border-radius:14px;background:var(--btn);border:1px solid var(--btn-b);text-align:left;cursor:pointer;font-size:14px}
.pn2{display:flex;flex-direction:column;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pn2 small{color:var(--fg2);font-size:12px}
.pbar{height:8px;border-radius:4px;background:var(--track);overflow:hidden}
.pbar i{display:block;height:100%;border-radius:4px;background:var(--gold)}
.pw{text-align:right;font-variant-numeric:tabular-nums}
.pnote{font-size:12px;line-height:1.45;padding:6px 4px 0}
.camtile .slot{aspect-ratio:16/9;pointer-events:none;background:#1d2128;display:flex;align-items:center;justify-content:center;color:#D8DEE9;font-size:13px}
.camtile .slot > *{width:100%;height:100%;display:block}
.camtile.live::after{content:"LIVE";position:absolute;top:10px;right:10px;font-size:11px;letter-spacing:.08em;padding:3px 8px;border-radius:999px;background:rgba(191,97,106,.85);color:#fff}
.camlink{display:flex;align-items:center;gap:10px;border-radius:16px;padding:12px 14px;font-size:15px;min-height:48px;width:100%}
.toast:not([hidden]){animation:pop .35s cubic-bezier(.34,1.56,.64,1)}
@keyframes pop{from{opacity:0;transform:translateX(-50%) translateY(10px) scale(.9)}}
.alert{animation:up .4s ease-out both}
@media (prefers-reduced-motion:reduce){.b,.room rect,.layout > *,.sheet.enter > *,.camgrid .camtile,.b.on,.b.pending,.b.done,.alert{animation:none!important;transition:none!important}.rip{display:none}}
.saver{position:absolute;inset:0;z-index:20;background:#1d2128;overflow:hidden;cursor:none;opacity:0;pointer-events:none;transition:opacity 1.2s ease}
.saver.show{opacity:1;pointer-events:auto}
.ph{position:absolute;inset:0;opacity:0;transition:opacity 2.4s ease;filter:brightness(var(--dim,1))}
.ph.cur{opacity:1}
.ph img{position:absolute;display:block}
.ph .fg{inset:-4%;width:108%;height:108%;object-fit:cover}
.ph .bg,.ph .pane{display:none}
.ph.cur:not(.fit) .fg{animation:kb var(--kb,24s) ease-in-out forwards}
.ph.cur.alt:not(.fit) .fg{animation-name:kb2}
/* photos that do not fill the screen: blurred copy on the sides + glass pane + whole photo floating */
.ph.fit .bg{display:block;inset:-10%;width:120%;height:120%;object-fit:cover;filter:blur(42px) saturate(1.5) brightness(.78)}
.ph.fit .pane{display:block;position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 38%,rgba(255,255,255,.02) 62%,rgba(255,255,255,.12));box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 120px rgba(255,255,255,.06)}
.ph.fit .fg{inset:auto;left:50%;top:50%;object-fit:contain;border-radius:20px;transform:translate(-50%,-50%);box-shadow:0 0 0 1px rgba(255,255,255,.35),0 2px 0 rgba(255,255,255,.25) inset,0 40px 90px rgba(0,0,0,.45),0 0 60px rgba(255,255,255,.08)}
.ph.fith .fg{height:90%;width:auto;max-width:94%}
.ph.fitw .fg{width:90%;height:auto;max-height:94%}
.ph.cur.fit .fg{animation:kbfit var(--kb,24s) ease-out forwards}
.ph.cur.fit .bg{animation:kbbg var(--kb,24s) ease-in-out forwards}
@keyframes kbfit{from{transform:translate(-50%,-50%) scale(1.045)}to{transform:translate(-50%,-50%) scale(1)}}
@keyframes kbbg{from{transform:scale(1.15) translate(2%,1%)}to{transform:scale(1.05) translate(-2%,-1%)}}
@keyframes kb{from{transform:scale(1.08) translate(1.5%,1%)}to{transform:scale(1) translate(-1%,-1%)}}
@keyframes kb2{from{transform:scale(1) translate(-1.5%,1%)}to{transform:scale(1.08) translate(1%,-1%)}}
.saver .orb{opacity:calc(var(--p1) * 1.2);animation:drift 40s ease-in-out infinite alternate}
@keyframes drift{to{transform:translate(12%,8%) scale(1.15)}}
.veil{position:absolute;inset:0;pointer-events:none;background:linear-gradient(to top,rgba(20,24,32,.55),rgba(20,24,32,0) 45%)}
.scard{position:absolute;left:clamp(20px,3vw,40px);bottom:clamp(20px,3vw,40px);padding:22px 28px;border-radius:30px;color:#ECEFF4;background:rgba(46,52,64,.28);border-color:rgba(255,255,255,.22);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 24px 60px rgba(0,0,0,.25)}
.sclock{font-size:clamp(64px,8vw,112px);font-weight:300;line-height:.95;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.sline{display:flex;gap:14px;align-items:center;margin-top:10px;font-size:17px;color:rgba(236,239,244,.85)}
.sline svg{color:#EBCB8B}
.scap{position:absolute;right:clamp(20px,3vw,40px);bottom:clamp(20px,3vw,40px);font-size:13px;padding:8px 14px;border-radius:999px;color:#ECEFF4;background:rgba(46,52,64,.3);border-color:rgba(255,255,255,.2);max-width:40%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scap:empty{display:none}
@media (prefers-reduced-motion:reduce){.ph .fg,.ph .bg,.saver .orb{animation:none!important}}
/* Lite mode (slow tablets): no live blur, short shadows, fewer decorative animations */
:host([lite]) .g{backdrop-filter:none;-webkit-backdrop-filter:none;box-shadow:inset 0 1px 0 var(--hi),0 6px 18px var(--shadow)}
:host([lite][theme=night]) .g{background:rgba(255,255,255,.11)}
:host([lite][theme=day]) .g{background:rgba(255,255,255,.55)}
:host([lite]) .layout > *,:host([lite]) .alert,:host([lite]) .camgrid .camtile,:host([lite]) .b.on,:host([lite]) .room.sel rect{animation:none}
:host([lite]) .sheet.enter > *{animation-duration:.25s;animation-delay:0s}
:host([lite]) .world,:host([lite]) .r3 .fl,:host([lite]) .root{transition:none}
:host([lite]) .b{transition:background .15s,transform .2s ease-out}
:host([lite]) .b:hover{transform:none}
:host([lite]) .ph.cur.fit .bg,:host([lite]) .saver .orb{animation:none}
:host([lite]) .ph.fit .bg{filter:blur(24px) brightness(.75)}
:host([lite]) .r3.lit .fl{box-shadow:none}
/* 4:3 tablets around 1024×768: tighter spacing, wider room panel */
@media (min-width:901px) and (max-width:1180px){
 .layout{padding:12px;gap:12px;grid-template-columns:206px minmax(0,1fr)}
 aside{padding:18px 16px;gap:14px;border-radius:26px}
 .clock{font-size:48px}
 .theme{top:12px;right:12px;width:40px;height:40px}
 .wt{font-size:18px}
 .weather svg{width:28px;height:28px}
 .person{font-size:14px}.avatar{width:32px;height:32px}
 .alarm{padding:10px;font-size:13.5px;min-height:48px;gap:6px;white-space:nowrap}
 .alarm .act{font-size:12px}
 .alarm svg{flex:none}
 .alarm .act{display:none}
 .alarm.confirm .act{display:inline;margin-left:auto}
 .alarm.confirm > span:nth-child(2){display:none}
 .alert{padding:9px 12px;font-size:13px;line-height:1.3}
 .stat .v{font-size:22px}
 main{padding:12px;gap:12px;border-radius:26px}
 .head{flex-wrap:nowrap;gap:8px}
 .head h1{font-size:22px;flex:none}
 /* one row of chips: the ones that do not fit wrap and stay hidden */
 #chips{display:flex!important;flex-wrap:wrap;gap:6px;min-width:0;height:28px;overflow:hidden;justify-content:flex-end;flex:1}
 .chip{font-size:12px;padding:6px 10px;white-space:nowrap;flex:none}
 .hint{display:none}
 .sheet{width:266px;padding:14px;gap:8px;border-radius:22px}
 .sheet h2{font-size:18px}
 .big{font-size:40px}
 .ctl{padding:9px 12px;min-height:44px;font-size:14px;border-radius:14px}
 .ctl .s{font-size:12px}
 .box{padding:10px 12px;border-radius:14px}
 .box .row span:first-child,.climate > div{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 .cover-row{margin-top:6px}
 .rnd{width:44px;height:44px}
 nav{padding:10px;gap:10px;border-radius:24px;grid-template-columns:repeat(6,minmax(0,1fr))}
 nav .b{flex-direction:column;gap:4px;font-size:13px;min-height:62px;border-radius:18px;line-height:1.15;padding:6px 4px;white-space:nowrap}
 nav .b span{overflow:hidden;text-overflow:ellipsis;max-width:100%}
 .camgrid{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
 .scard{padding:16px 22px}
 .sclock{font-size:84px}
}
@media (max-width:900px){
 .root{overflow-y:auto}
 .layout{height:auto;grid-template-columns:1fr;grid-template-rows:auto auto auto}
 nav{grid-column:1}
 main{flex-direction:column}
 .sheet{width:auto}
 aside{overflow:visible}
}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
`;

class HomePanel extends HTMLElement {
  constructor() {
    super();
    this._config = DEFAULT_CONFIG;
    this._room = null;
    this._themeOverride = null;
    this._sig = {};
    this._forecast = null;
    this._confirm = null;
    this._camFull = null;
    this.attachShadow({ mode: "open" });
    // If HA set hass/panel before the class was registered, those values became plain
    // own properties that shadow the setters: re-apply them through the setters.
    for (const prop of ["panel", "narrow", "route", "hass"]) {
      if (Object.prototype.hasOwnProperty.call(this, prop)) {
        const value = this[prop];
        delete this[prop];
        this[prop] = value;
      }
    }
  }

  set panel(panel) {
    const user = panel?.config || {};
    this._config = { ...DEFAULT_CONFIG, ...user };
    LOCALE = this._config.locale;
  }

  set hass(hass) {
    const prev = this._hass;
    this._hass = hass;
    if (!prev) { this._build(); if (this.isConnected) this._hideSidebar(); this._schedule(0); return; }
    // HA sends a new hass object for every change of any entity: redraw only
    // when an entity this panel actually shows has changed.
    if (this._relevantChange(prev, hass)) this._schedule();
  }
  _schedule(delay) {
    if (this._updT) return;
    const min = delay ?? (this._lite ? 1000 : 400);
    const wait = Math.max(0, (this._lastUpd || 0) + min - Date.now());
    this._updT = setTimeout(() => requestAnimationFrame(() => {
      this._updT = null; this._lastUpd = Date.now(); this._update();
    }), wait);
  }
  _isLite() {
    const mode = this._config.performance;
    if (mode === "lite") return true;
    if (mode === "full") return false;
    const ua = navigator.userAgent || "";
    return /Android [4-8][.;]/.test(ua) || (navigator.deviceMemory || 8) <= 2 || (navigator.hardwareConcurrency || 8) <= 4;
  }
  // Entities the panel uses, rebuilt every 10 minutes (home-wide lists rarely change).
  _buildWatch(h) {
    const c = this._config, all = Object.values(h.states);
    const ids = new Set([c.alarm, c.weather, c.sun, c.vacuum, c.washer?.state, c.washer?.progress, c.dryer?.state, c.dryer?.progress]);
    (c.extraHumidity || []).forEach((x) => ids.add(x.entity));
    for (const r of c.rooms) {
      [r.temp, r.humidity, r.climate, ...(r.lights || []), ...(r.media || [])].forEach((id) => ids.add(id));
      (r.toggles || []).forEach((t) => ids.add(t.entity));
      (r.covers || []).forEach((cv) => ids.add(cv.entity));
    }
    this._camGroups().forEach((g) => g.entities.forEach((id) => ids.add(id)));
    const pick = (fn) => all.filter(fn).map((x) => x.entity_id);
    this._lists = {
      persons: pick((x) => x.entity_id.startsWith("person.") && !c.excludePersons.includes(x.entity_id)),
      openings: pick((x) => x.entity_id.startsWith("binary_sensor.") && ["door", "window", "opening"].includes(x.attributes.device_class)),
      hazards: pick((x) => x.entity_id.startsWith("binary_sensor.") && ["moisture", "smoke"].includes(x.attributes.device_class)),
      climates: pick((x) => x.entity_id.startsWith("climate.")),
      power: pick((x) => x.entity_id.startsWith("sensor.") && x.attributes.device_class === "power" && x.attributes.unit_of_measurement === "W"),
    };
    // power changes constantly: the total is refreshed by the clock timer, not here
    [...this._lists.persons, ...this._lists.openings, ...this._lists.hazards, ...this._lists.climates].forEach((id) => ids.add(id));
    ids.delete(undefined); ids.delete(null);
    this._watch = [...ids];
    this._watchAt = Date.now();
  }
  _relevantChange(prev, next) {
    if (prev.states === next.states) return false;
    if (!this._watch || Date.now() - this._watchAt > 600000) { this._buildWatch(next); return true; }
    for (const id of this._watch) if (prev.states[id] !== next.states[id]) return true;
    return false;
  }
  _list(name) { if (!this._lists) this._buildWatch(this._hass); return this._lists[name].map((id) => this._s(id)).filter(Boolean); }
  _updateStats() {
    if (!this._hass || !this._$("stats")) return;
    const temps = this._config.rooms.map((r) => num(this._s(r.temp)?.state)).filter((t) => t != null);
    const avg = temps.length ? temps.reduce((a, b) => a + b, 0) / temps.length : null;
    let watt = 0;
    for (const st of this._list("power")) { const v = num(st.state); if (v != null && v > 0) watt += v; }
    this._set("stats", `<div class="stat"><div class="k">Home</div><div class="v">${fmt1(avg)}°</div></div><button class="stat statbtn" data-act="power" aria-label="Power details" style="text-align:right"><div class="k">Measured ›</div><div class="v">${fmt0(watt)} W</div></button>`);
    if (!this._$("powov")?.hidden) this._renderPower();
  }
  // Power details: devices drawing power now, with room and proportional bar.
  _areaOf(eid) {
    const h = this._hass, ent = h.entities?.[eid];
    const aid = ent?.area_id || h.devices?.[ent?.device_id]?.area_id;
    return (aid && h.areas?.[aid]?.name) || "";
  }
  _renderPower() {
    const rows = this._list("power").map((st) => ({
      id: st.entity_id,
      name: (st.attributes.friendly_name || st.entity_id).replace(/\s*(Power|Power Meter|Potenza)$/i, ""),
      area: this._areaOf(st.entity_id),
      w: num(st.state),
    }));
    const live = rows.filter((r) => r.w != null && r.w > 0).sort((a, b) => b.w - a.w);
    const idle = rows.filter((r) => r.w === 0).length;
    const off = rows.filter((r) => r.w == null).length;
    const total = live.reduce((a, r) => a + r.w, 0);
    const max = Math.max(1, ...live.map((r) => r.w));
    this._text("powtotal", `${fmt0(total)} W`);
    this._set("powlist", (live.length ? live.map((r) => `<button class="prow" data-act="more" data-e="${r.id}">
        <span class="pn2">${esc(r.name)}<small>${esc(r.area)}</small></span>
        <span class="pbar"><i style="width:${Math.max(3, (r.w / max) * 100).toFixed(0)}%"></i></span>
        <span class="pw">${r.w < 10 ? fmt1(r.w) : fmt0(r.w)} W</span></button>`).join("")
      : `<div class="mut" style="padding:12px 4px">No measured device is drawing power right now.</div>`)
      + `<div class="mut pnote">${idle} devices at 0 W${off ? ` · ${off} unavailable` : ""}. Sum of ${rows.length} power sensors. Appliances without their own meter are not included; add a whole-home meter for a true total.</div>`);
  }
  _openPower() {
    const ov = this._$("powov"); ov.hidden = false;
    ov.classList.remove("in"); void ov.offsetWidth; ov.classList.add("in");
    this._sig.powlist = null; this._renderPower();
  }
  get hass() { return this._hass; }

  _fire(type, detail, target = this) {
    target.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }
  // The sidebar setting is handled by the root <home-assistant> element: dispatch there
  // directly, because in disconnectedCallback this panel is already detached.
  _haRoot() { return document.querySelector("home-assistant") || this; }
  _hideSidebar() {
    if (!this._config.hideSidebar || this._sidebarHidden) return;
    let prev = "docked";
    try { prev = JSON.parse(localStorage.getItem("dockedSidebar")) || "docked"; } catch (e) { /* default value */ }
    this._prevDock = prev === "always_hidden" ? null : prev;
    this._sidebarHidden = true;
    if (prev !== "always_hidden") this._fire("hass-dock-sidebar", { dock: "always_hidden" }, this._haRoot());
  }
  _restoreSidebar() {
    if (!this._sidebarHidden) return;
    this._sidebarHidden = false;
    if (this._prevDock) this._fire("hass-dock-sidebar", { dock: this._prevDock }, this._haRoot());
  }

  async _keepAwake() {
    if (!this._config.keepAwake) return;
    try {
      if ("wakeLock" in navigator && window.isSecureContext) {
        if (!this._lock) {
          this._lock = await navigator.wakeLock.request("screen");
          this._lock.addEventListener("release", () => { this._lock = null; });
        }
        return;
      }
    } catch (e) { /* fall back to the video */ }
    if (!this._awake) {
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true;
      v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
      v.src = "/local/home-panel/awake.mp4";
      v.style.cssText = "position:absolute;width:1px;height:1px;opacity:.01;pointer-events:none;left:0;top:0";
      this.shadowRoot.appendChild(v);
      this._awake = v;
    }
    if (this._awake.paused) this._awake.play().catch(() => { /* retried on the next touch */ });
  }
  _releaseAwake() {
    try { this._lock?.release(); } catch (e) { /* already released */ }
    this._lock = null;
    if (this._awake) this._awake.pause();
  }

  connectedCallback() {
    if (this._hass) this._hideSidebar();
    this._keepAwake();
    this._onVis = () => { if (!document.hidden) this._keepAwake(); };
    document.addEventListener("visibilitychange", this._onVis);
    this._clockTimer = setInterval(() => this._tick(), 10000);
    this._camTimer = setInterval(() => this._refreshCams(), 3000);
    this._forecastTimer = setInterval(() => this._loadForecast(), 30 * 60 * 1000);
    if (this._hass) this._loadForecast();
  }
  disconnectedCallback() {
    clearInterval(this._clockTimer); clearInterval(this._camTimer); clearInterval(this._forecastTimer); clearTimeout(this._idle);
    clearTimeout(this._saverIdle); clearInterval(this._saverT);
    this._restoreSidebar();
    this._releaseAwake();
    document.removeEventListener("visibilitychange", this._onVis);
  }

  // ---------- helpers ----------
  _s(id) { return this._hass?.states?.[id]; }
  _name(id, fallback) { return fallback || this._s(id)?.attributes?.friendly_name || id; }
  _call(service, data = {}) {
    const [domain, srv] = service.split(".");
    return this._hass.callService(domain, srv, data).catch((e) => this._toast(`Failed: ${e.message || e}`));
  }
  _allLights() { return this._config.rooms.flatMap((r) => r.lights || []); }
  _$(id) { return this.shadowRoot.getElementById(id); }
  _set(id, html) {
    if (this._sig[id] === html) return;
    this._sig[id] = html;
    const el = this._$(id); if (el) el.innerHTML = html;
  }
  _text(id, t) { const el = this._$(id); if (el && el.textContent !== t) el.textContent = t; }
  _toast(msg) {
    const t = this._$("toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(this._toastT); this._toastT = setTimeout(() => (t.hidden = true), 2200);
  }
  _moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  _bumpIdle() {
    clearTimeout(this._idle);
    this._idle = setTimeout(() => { this._room = null; this._update(); }, this._config.idleResetSeconds * 1000);
  }

  // ---------- skeleton ----------
  _build() {
    if (!document.getElementById("home-panel-font")) {
      const l = document.createElement("link");
      l.id = "home-panel-font"; l.rel = "stylesheet";
      // Variable Inter with optical size: at large sizes it uses the "Display" cut, close to SF Pro
      l.href = "https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,200..700&display=swap";
      document.head.appendChild(l);
    }
    const c = this._config;
    for (const u of [c.planImage, c.planNight, c.planLit]) if (u) { const im = new Image(); im.src = u; }
    this._lite = this._isLite();
    this._drawer = c.sheetMode === "drawer" || (c.sheetMode === "auto" && window.innerWidth <= 1180);
    this.toggleAttribute("drawer", this._drawer);
    this.toggleAttribute("lite", this._lite);
    this.style.setProperty("--blur", `${c.blur}px`);
    this.shadowRoot.innerHTML = `
<style>${STYLE}</style>
<div class="root">
  <div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div><div class="orb o4"></div>
  <div class="layout">
    <aside class="g">
      <button class="b theme" id="themebtn" data-act="theme" aria-label="Toggle theme"></button>
      <div>
        <div class="clock" id="clock">--:--</div>
        <div class="mut" id="date" style="font-size:16px;margin-top:8px"></div>
      </div>
      <div class="weather" id="weather"></div>
      <div id="people" style="display:flex;flex-direction:column;gap:10px"></div>
      <button class="b alarm" id="alarm" data-act="alarm"></button>
      <div class="alerts"><div class="label">Worth checking</div><div id="alerts" class="alerts"></div></div>
      <div class="stats" id="stats"></div>
    </aside>
    <main class="g">
      <div class="planwrap">
        <div class="head"><button class="b rnd" data-act="menu" aria-label="Open the Home Assistant menu">${icon("menu")}</button><h1>${esc(c.title)}</h1><div id="chips" style="display:contents"></div></div>
        ${this._is3d() ? `<div class="planbox" id="planbox" role="img" aria-label="3D floor plan"><div class="world" id="plan"></div></div>` : `<svg class="plan" id="plan" data-act="planbg" viewBox="${this._config.planImage ? (this._config.planViewBox || `0 0 ${(this._config.planSize || [900, 641]).join(" ")}`) : "-6 -6 266 237"}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Floor plan"></svg>`}
        <div class="hint">Tap a room for controls · long-press for details</div>
      </div>
      <section class="g sheet" id="sheet" aria-live="polite"></section>
    </main>
    <nav class="g" id="scenes">
      ${c.scenes.map((s, i) => `<button class="b" data-act="scene" data-i="${i}">${icon(s.icon, 22)}<span>${esc(s.label)}</span></button>`).join("")}
    </nav>
  </div>
  <div class="overlay" id="camov" hidden data-act="cams-close">
    <div class="g cams" data-act="stop">
      <div class="row"><h2 style="margin:0;font-size:22px;font-weight:500;flex:1" id="camtitle">Cameras</h2>
        <button class="b rnd" data-act="cams-close" aria-label="Close">${icon("x")}</button></div>
      <div class="camgrid" id="camgrid"></div>
      <div class="camfull" id="camfull" hidden></div>
    </div>
  </div>
  <div class="saver" id="saver" aria-hidden="true">
    <div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div>
    <div class="ph" id="ph0"><img class="bg" alt=""><div class="pane"></div><img class="fg" alt=""></div><div class="ph" id="ph1"><img class="bg" alt=""><div class="pane"></div><img class="fg" alt=""></div>
    <div class="veil"></div>
    <div class="scard g"><div class="sclock" id="sclock">--:--</div><div class="sline" id="sline"></div></div>
    <div class="scap g" id="scap"></div>
  </div>
  <div class="overlay" id="powov" hidden data-act="power-close">
    <div class="g pcard" data-act="stop">
      <div class="row"><h2 style="margin:0;font-size:22px;font-weight:500;flex:1">Power right now</h2>
        <span id="powtotal" style="font-size:22px;font-weight:300"></span>
        <button class="b rnd" data-act="energy" aria-label="Open Home Assistant Energy" title="Energy">${icon("bulb")}</button>
        <button class="b rnd" data-act="power-close" aria-label="Close">${icon("x")}</button></div>
      <div id="powlist"></div>
    </div>
  </div>
  <div class="toast g" id="toast" hidden></div>
</div>`;
    const root = this.shadowRoot;
    root.addEventListener("click", (e) => this._onClick(e));
    root.addEventListener("change", (e) => this._onChange(e));
    root.addEventListener("pointerdown", (e) => this._onPress(e));
    root.addEventListener("pointerup", () => clearTimeout(this._pressT));
    root.addEventListener("pointercancel", () => clearTimeout(this._pressT));
    // Screensaver: any touch resets the idle timer. The screensaver closes on first contact
    // (touch, click, pen) and that gesture never reaches the controls underneath:
    // the click that follows is swallowed for 700 ms.
    const saver = this._$("saver");
    const dismiss = (e) => {
      if (!this._saverOn) return;
      e.stopPropagation(); if (e.cancelable) e.preventDefault();
      this._swallowUntil = Date.now() + 700;
      this._hideSaver();
    };
    saver.addEventListener("pointerdown", dismiss, true);
    saver.addEventListener("touchstart", dismiss, { capture: true, passive: false });
    saver.addEventListener("mousedown", dismiss, true);
    root.addEventListener("click", (e) => {
      if (Date.now() < (this._swallowUntil || 0)) { e.stopPropagation(); e.preventDefault(); }
    }, true);
    root.addEventListener("pointerdown", () => { this._resetSaverTimer(); this._keepAwake(); }, true);
    root.addEventListener("keydown", () => this._resetSaverTimer(), true);
    if (this._is3d()) {
      this._ro = new ResizeObserver(() => this._fitPlan());
      this._ro.observe(this._$("planbox"));
      requestAnimationFrame(() => this._fitPlan());
    }
    this._resetSaverTimer();
    this._tick();
    this._loadForecast();
    // preload the photo list so the screensaver starts instantly
    if (this._saverCfg().enabled) setTimeout(() => this._loadAlbum().catch((e) => { this._photosErr = e.message || String(e); }), 3000);
  }

  // ---------- screensaver ----------
  _saverCfg() { return { ...DEFAULT_CONFIG.screensaver, ...(this._config.screensaver || {}) }; }
  _resetSaverTimer() {
    const sc = this._saverCfg();
    clearTimeout(this._saverIdle);
    if (!sc.enabled) return;
    this._saverIdle = setTimeout(() => this._showSaver(), sc.idleMinutes * 60000);
  }
  async _showSaver(manual = false) {
    if (this._saverOn) return;
    const camOpen = this._$("camov") && !this._$("camov").hidden && this._camFull;
    if (camOpen && !manual) { this._resetSaverTimer(); return; }
    if (!this._$("camov").hidden) { this._camFull = null; this._$("camov").hidden = true; this._$("camfull").innerHTML = ""; this._$("camgrid").innerHTML = ""; this._sig.camgrid = null; }
    clearTimeout(this._saverIdle);
    this._saverOn = true;
    this._room = null;
    this._$("saver").classList.add("show");
    this._saverTick();
    await this._nextPhoto();
    clearInterval(this._saverT);
    this._saverT = setInterval(() => this._nextPhoto(), this._saverCfg().intervalSeconds * 1000);
  }
  _hideSaver() {
    if (!this._saverOn) return;
    this._saverOn = false;
    clearInterval(this._saverT);
    this._$("saver").classList.remove("show");
    this._update();
    this._resetSaverTimer();
  }
  _saverTick() {
    if (!this._saverOn) return;
    const now = new Date();
    this._text("sclock", now.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }));
    const d = now.toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });
    const w = this._s(this._config.weather);
    const wtxt = w ? `${icon(w.state === "clear-night" ? "moon" : ["rainy", "pouring"].includes(w.state) ? "rain" : ["cloudy", "fog", "partlycloudy"].includes(w.state) ? "cloud" : "sun", 22)}<span>${fmt0(w.attributes.temperature)}° ${esc(WEATHER_TXT[w.state] || "")}</span>` : "";
    const lights = this._allLights().filter((l) => isOn(this._s(l))).length;
    this._set("sline", `<span>${esc(d.charAt(0).toUpperCase() + d.slice(1))}</span>${wtxt}${lights ? `<span>· ${lights === 1 ? "1 light on" : lights + " lights on"}</span>` : ""}`);
    const night = this._s(this._config.sun)?.state === "below_horizon";
    this._$("saver").style.setProperty("--dim", night ? this._saverCfg().nightDim : 1);
  }
  async _browse(id) {
    return this._hass.callWS({ type: "media_source/browse_media", media_content_id: id });
  }
  async _loadAlbum() {
    if (this._photos && Date.now() - this._photosAt < 6 * 3600 * 1000) return this._photos;
    const want = (this._saverCfg().album || "").trim().toLowerCase();
    let album = null;
    let albumsNode = null;
    // breadth-first walk of the Immich media tree, at most 4 levels
    let level = [await this._browse("media-source://immich")];
    for (let depth = 0; depth < 4 && !album && level.length; depth++) {
      const next = [];
      for (const node of level) {
        for (const ch of node.children || []) {
          if (!ch.can_expand) continue;
          const title = (ch.title || "").trim().toLowerCase();
          if (want && title === want) { album = ch; break; }
          if (!albumsNode && ["albums", "album"].includes(title)) albumsNode = ch;
          next.push(ch);
        }
        if (album) break;
      }
      if (!album && albumsNode) {
        // albums first: avoids browsing people and tags
        const list = await this._browse(albumsNode.media_content_id);
        const kids = (list.children || []).filter((c) => c.can_expand);
        album = (want ? kids.find((c) => (c.title || "").trim().toLowerCase() === want) : kids[0]) || null;
      }
      if (album) break;
      level = await Promise.all(next.slice(0, 30).map((n) => this._browse(n.media_content_id).catch(() => ({ children: [] }))));
    }
    if (!album) throw new Error(want ? `Immich album "${this._saverCfg().album}" not found` : "No Immich album found");
    const full = await this._browse(album.media_content_id);
    const photos = (full.children || []).filter((c) => c.media_class === "image" || (c.media_content_type || "").startsWith("image"));
    for (let i = photos.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [photos[i], photos[j]] = [photos[j], photos[i]]; }
    this._photos = photos; this._photosAt = Date.now(); this._photoIdx = 0;
    this._albumTitle = full.title || album.title;
    return photos;
  }
  async _nextPhoto() {
    this._saverTick();
    let photos;
    try { photos = await this._loadAlbum(); }
    catch (e) { console.warn("home-panel salvaschermo:", e.message || e); this._photosErr = e.message || String(e); return; }
    if (!photos.length || !this._saverOn) return;
    const item = photos[this._photoIdx++ % photos.length];
    try {
      const res = await this._hass.callWS({ type: "media_source/resolve_media", media_content_id: item.media_content_id, expires: 3600 });
      const url = this._hass.hassUrl(res.url);
      const im = new Image();
      await new Promise((ok, ko) => { im.onload = ok; im.onerror = ko; im.src = url; });
      if (!this._saverOn) return;
      const a = this._$("ph0"), b = this._$("ph1");
      const [show, hide] = a.classList.contains("cur") ? [b, a] : [a, b];
      show.querySelector(".fg").src = url;
      show.querySelector(".bg").src = url;
      // photo vs screen ratio: if it differs by more than 12% show the whole photo with glass sides
      const sv = this._$("saver");
      const ratio = (im.naturalWidth / im.naturalHeight) / ((sv.clientWidth || 16) / (sv.clientHeight || 10));
      show.classList.toggle("fit", ratio < 0.88 || ratio > 1.14);
      show.classList.toggle("fith", ratio < 0.88);
      show.classList.toggle("fitw", ratio > 1.14);
      show.style.setProperty("--kb", `${this._saverCfg().intervalSeconds + 4}s`);
      show.classList.toggle("alt", this._photoIdx % 2 === 0);
      show.classList.remove("cur"); void show.offsetWidth; show.classList.add("cur");
      hide.classList.remove("cur");
      this._text("scap", this._albumTitle || "");
    } catch (e) { /* skip this photo */ }
  }

  // ---------- update ----------
  _theme() {
    if (this._themeOverride) return this._themeOverride;
    const sun = this._s(this._config.sun);
    return sun && sun.state === "below_horizon" ? "night" : "day";
  }

  _tick() {
    if (this._awake?.paused || (this._config.keepAwake && !this._awake && !this._lock)) this._keepAwake();
    this._saverTick();
    this._updateStats();
    const now = new Date();
    this._text("clock", now.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }));
    const d = now.toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" });
    this._text("date", d.charAt(0).toUpperCase() + d.slice(1));
  }

  async _loadForecast() {
    if (!this._hass) return;
    try {
      const res = await this._hass.callWS({
        type: "call_service", domain: "weather", service: "get_forecasts",
        service_data: { type: "daily" }, target: { entity_id: this._config.weather }, return_response: true,
      });
      this._forecast = res?.response?.[this._config.weather]?.forecast?.[0] || null;
      this._update();
    } catch (e) { this._forecast = null; }
  }

  _update() {
    if (!this._hass || !this.shadowRoot.getElementById("plan")) return;
    const c = this._config;
    const theme = this._theme();
    if (this.getAttribute("theme") !== theme) this.setAttribute("theme", theme);
    this._set("themebtn", icon(theme === "night" ? "moon" : "sun", 20));

    // weather
    const w = this._s(c.weather);
    if (w) {
      const ic = ["rainy", "pouring", "lightning-rainy", "snowy-rainy", "hail"].includes(w.state) ? "rain"
        : ["cloudy", "fog", "partlycloudy", "windy"].includes(w.state) ? "cloud" : w.state === "clear-night" ? "moon" : "sun";
      const f = this._forecast;
      const range = f ? `Low ${fmt0(f.templow)}° · high ${fmt0(f.temperature)}°` : `Humidity ${fmt0(w.attributes.humidity)}%`;
      this._set("weather", `${icon(ic, 34)}<div><div class="wt">${fmt0(w.attributes.temperature)}°  ${esc(WEATHER_TXT[w.state] || w.state)}</div><div class="mut" style="font-size:13px">${range}</div></div>`);
    }

    // people
    const people = this._list("persons");
    this._set("people", people.map((p) => {
      const name = p.attributes.friendly_name || p.entity_id;
      const pic = p.attributes.entity_picture;
      const st = p.state === "home" ? '<span class="st home">home</span>' : `<span class="st mut">${p.state === "not_home" ? "away" : esc(p.state)}</span>`;
      return `<div class="person"><div class="avatar">${pic ? `<img src="${esc(pic)}" alt="">` : esc(name[0])}</div><div>${esc(name)}</div>${st}</div>`;
    }).join(""));

    // alarm
    const a = this._s(c.alarm);
    if (this._saverOn && a?.state === "triggered") this._hideSaver();
    const abtn = this._$("alarm");
    if (a) {
      const armed = a.state.startsWith("armed");
      abtn.classList.toggle("armed", armed);
      abtn.classList.toggle("triggered", a.state === "triggered");
      abtn.classList.toggle("confirm", this._confirm === "alarm");
      const act = this._confirm === "alarm" ? (armed ? "Tap again to disarm" : "Tap again to arm") : armed ? "Disarm" : "Arm";
      this._set("alarm", `${icon("shield")}<span>${esc(ALARM_TXT[a.state] || a.state)}</span><span class="act">${act}</span>`);
    }

    // rooms: data
    const rooms = c.rooms.map((r) => {
      const lightsOn = [...(r.lights || []), ...(r.toggles || []).filter((t) => t.light).map((t) => t.entity)]
        .filter((l) => isOn(this._s(l))).length;
      return { ...r, t: num(this._s(r.temp)?.state), h: num(this._s(r.humidity)?.state), lightsOn };
    });

    // floor plan
    this._set("plan", this._is3d() ? this._plan3d(rooms) : this._config.planImage ? this._planImage(rooms) : this._planSvg(rooms));

    // chips
    const totalLights = rooms.reduce((n, r) => n + r.lightsOn, 0);
    const openings = this._list("openings");
    const open = openings.filter((s) => s.state === "on");
    const vac = this._s(c.vacuum);
    const chips = [
      `${totalLights === 0 ? "Lights off" : totalLights === 1 ? "1 light on" : `${totalLights} lights on`}`,
      open.length ? `${open.length} ${open.length === 1 ? "opening" : "openings"}` : `${openings.length} windows closed`,
    ];
    if (vac && !unavailable(vac)) chips.push(`Vacuum ${VACUUM_TXT[vac.state] || vac.state}`);
    for (const m of [c.washer, c.dryer]) {
      const st = this._s(m?.state);
      if (st && st.state === "run") {
        const pr = num(this._s(m.progress)?.state);
        chips.push(`${m.name} ${pr != null ? fmt0(pr) + "%" : "running"}`);
      }
    }
    this._set("chips", chips.map((t) => `<span class="chip">${esc(t)}</span>`).join(""));

    // worth checking
    const alerts = [];
    const ws = this._s(c.alarm);
    if (ws?.state === "triggered") alerts.push({ t: "Alarm triggered", warn: true });
    for (const s of this._list("hazards")) {
      if (s.state !== "on") continue;
      alerts.push({ t: `${s.attributes.device_class === "smoke" ? "Smoke" : "Leak"}: ${s.attributes.friendly_name}`, warn: true });
    }
    open.forEach((s) => alerts.push({ t: `${s.attributes.friendly_name} open`, warn: false }));
    const offline = this._list("climates")
      .filter((s) => s.state === "unavailable")
      .map((s) => (s.attributes.friendly_name || s.entity_id));
    if (offline.length) alerts.push({ t: `${offline.join(", ")} offline`, warn: true });
    const hum = [...rooms.filter((r) => r.h != null).map((r) => ({ name: r.name, h: r.h })),
      ...(c.extraHumidity || []).map((x) => ({ name: x.name, h: num(this._s(x.entity)?.state) }))]
      .filter((x) => x.h != null && x.h >= c.humidityAlert);
    hum.forEach((x) => alerts.push({ t: `${x.name} at ${fmt0(x.h)}% humidity`, warn: false }));
    this._set("alerts", alerts.length
      ? alerts.slice(0, 4).map((x) => `<div class="alert ${x.warn ? "warn" : ""}">${esc(x.t)}</div>`).join("")
      : `<div class="alert">Tutto a posto</div>`);

    // stats
    this._updateStats();

    // room panel
    const sel = rooms.find((r) => r.id === (this._room || c.defaultRoom)) || rooms[0];
    this._set("sheet", this._sheet(sel));
    const sheetEl = this._$("sheet");
    sheetEl.classList.toggle("open", !this._drawer || !!this._room);
    [...sheetEl.children].forEach((ch, i) => ch.style.setProperty("--n", i));
    if (this._sheetRoom !== sel.id) {
      this._sheetRoom = sel.id;
      sheetEl.classList.remove("enter"); void sheetEl.offsetWidth; sheetEl.classList.add("enter");
      clearTimeout(this._enterT); this._enterT = setTimeout(() => sheetEl.classList.remove("enter"), 900);
    }

    // scenes: confirmed state
    this.shadowRoot.querySelectorAll('[data-act="scene"]').forEach((b) => b.classList.toggle("done", b.dataset.i === this._sceneDone));

    // cameras (refresh titles without reloading images)
    if (!this._$("camov").hidden) this._renderCams();
  }

  // ---------- 3D floor plan ----------
  _is3d() { return !!this._config.plan3d; }
  _p3() { return { ...DEFAULT_CONFIG.plan3d, ...(typeof this._config.plan3d === "object" ? this._config.plan3d : {}) }; }
  _fitPlan() {
    const box = this._$("planbox"), world = this._$("plan");
    if (!box || !world) return;
    const S = 2, W = 254 * S, H = 224 * S;
    const { tilt, spin, wallHeight } = this._p3();
    const t = (tilt * Math.PI) / 180, a = (spin * Math.PI) / 180;
    // footprint of the rotated, tilted plan, so it fits its box
    const c = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a));
    const wr = W * c + H * sn;
    const hr = (W * sn + H * c) * Math.cos(t) + wallHeight * S * Math.sin(t);
    const k = Math.max(0.2, Math.min(box.clientWidth / wr, box.clientHeight / hr) * 1.05);
    world.style.width = `${W}px`; world.style.height = `${H}px`;
    world.style.setProperty("--wh", `${wallHeight * S}px`);
    world.style.setProperty("--tilt", `${tilt}deg`);
    world.style.setProperty("--spin", `${spin}deg`);
    world.style.transform = `translate(-50%,-46%) scale(${k.toFixed(3)}) rotateX(${tilt}deg) rotateZ(${spin}deg)`;
  }
  _plan3d(rooms) {
    const S = 2;
    const selId = this._room || (this._drawer ? null : this._config.defaultRoom);
    const parts = rooms.map((r) => {
      const [x, y, w, h] = r.rect;
      const lit = r.lightsOn > 0;
      const cls = `r3${lit ? " lit" : ""}${r.id === selId ? " sel" : ""}`;
      const ts = r.compact ? (w < 40 ? 15 : 20) : h < 45 ? 22 : 30;
      const hasLights = (r.lights || []).length > 0;
      const name = r.short ? `<div class="n">${esc(r.short)}${hasLights ? '<span class="dot"></span>' : ""}</div>` : "";
      const temp = r.t != null ? `<div class="t" style="--ts:${ts}px">${fmt1(r.t)}°</div>` : "";
      return `<div class="${cls}" data-act="room" data-room="${r.id}" data-hold="${r.climate || r.temp || ""}" role="button" aria-label="${esc(r.name)}" style="left:${x * S}px;top:${y * S}px;width:${w * S}px;height:${h * S}px">
        <div class="fl"></div><div class="glow"></div>
        <div class="w n"></div><div class="w s"></div><div class="w o"></div><div class="w e"></div>
        <div class="lab">${name}${temp}</div></div>`;
    });
    const wins = rooms.flatMap((r) => (r.covers || []).filter((cv) => cv.line).map((cv) => {
      const st = this._s(cv.entity);
      const pos = num(st?.attributes?.current_position);
      const color = unavailable(st) ? "var(--dot)" : pos === 0 ? "var(--frost-off)" : "var(--frost)";
      const [x1, y1, x2, y2] = cv.line;
      const vertical = x1 === x2;
      const geo = vertical
        ? `left:${Math.max(0, Math.min(254, x1)) * S}px;top:${y1 * S}px;height:${(y2 - y1) * S}px`
        : `left:${x1 * S}px;top:${Math.max(0, y1) * S}px;width:${(x2 - x1) * S}px`;
      return `<div class="win3d ${vertical ? "v" : "h"}" style="${geo};background:${color}"></div>`;
    }));
    return parts.join("") + wins.join("");
  }

  // 2D plan on a render: tap areas, glass labels, simulated light pools for lamps that are on.
  _planImage(rooms) {
    const c = this._config;
    const selId = this._room || (this._drawer ? null : c.defaultRoom);
    const [PW, PH] = c.planSize || [900, 641];
    const [vx, vy, vw, vh] = (c.planViewBox || `0 0 ${PW} ${PH}`).split(/\s+/).map(Number);
    const night = this._theme() === "night" && !!c.planNight;
    const litHref = c.planLit || c.planImage;   // no lit render → warm the plan itself with a CSS filter
    const base = night ? c.planNight : c.planImage;
    // light pool: full at the centre, soft towards the edges (like a real lamp)
    const defs = `<defs><radialGradient id="lpool">
        <stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".35" stop-color="#fff" stop-opacity=".82"/>
        <stop offset=".7" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <clipPath id="cpclip"><rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" rx="26"/></clipPath></defs>`;
    const img = `<image class="pimg${night ? " raw" : ""}" clip-path="url(#cpclip)" href="${esc(base)}" x="0" y="0" width="${PW}" height="${PH}" preserveAspectRatio="none"/>`;
    const pools = [];
    for (const r of rooms) {
      if (!r.area) continue;
      const [x, y, w, h] = r.area;
      const lamps = { ...(r.lamps || {}) };
      // lights without a position: centre of the room
      [...(r.lights || []), ...(r.toggles || []).filter((t) => t.light).map((t) => t.entity)]
        .forEach((id) => { if (!lamps[id]) lamps[id] = [x + w / 2, y + h / 2, Math.max(w, h) * 0.7]; });
      const on = Object.entries(lamps).filter(([id]) => isOn(this._s(id)));
      if (!on.length) continue;
      const circles = on.map(([, [cx, cy, rad]]) => `<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#lpool)"/>`).join("");
      pools.push(`<clipPath id="cl-${r.id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath>
        <mask id="mk-${r.id}" maskUnits="userSpaceOnUse" x="0" y="0" width="${PW}" height="${PH}">${circles}</mask>
        <image class="lightpool${c.planLit ? "" : " litfx"}" href="${esc(litHref)}" x="0" y="0" width="${PW}" height="${PH}" preserveAspectRatio="none"
          clip-path="url(#cl-${r.id})" mask="url(#mk-${r.id})" opacity="${night ? 1 : 0.7}"/>`);
    }
    const parts = rooms.filter((r) => r.area).map((r) => {
      const [x, y, w, h] = r.area;
      const lit = r.lightsOn > 0;
      const cls = `ro${lit ? " lit" : ""}${r.id === selId ? " sel" : ""}`;
      const name = r.short || "";
      const temp = r.t != null ? `${fmt1(r.t)}°` : "";
      const small = w < 140;
      const pw = small ? Math.max(70, temp.length * 14 + 20) : Math.max(name.length * 9.2, temp.length * 15) + 36;
      const ph = small ? 42 : name ? 66 : 44;
      const px = x + (w - pw) / 2, py = y + (h - ph) / 2;
      const hasLights = (r.lights || []).length || (r.toggles || []).some((t) => t.light);
      const label = (temp || name) ? `<g pointer-events="none">
          <rect class="pill" x="${px}" y="${py}" width="${pw}" height="${ph}" rx="${ph / 2 > 22 ? 22 : ph / 2}"/>
          ${!small && name ? `<text class="pn" x="${px + pw / 2}" y="${py + 24}" text-anchor="middle">${esc(name)}</text>` : ""}
          ${temp ? `<text class="pt" x="${px + pw / 2}" y="${py + ph - (small ? 12 : 14)}" text-anchor="middle">${temp}</text>` : ""}
          ${hasLights && !small ? `<circle class="pd" cx="${px + pw - 16}" cy="${py + 16}" r="${lit ? 6 : 4.5}"/>` : ""}
        </g>` : "";
      return `<g class="${cls}" data-act="room" data-room="${r.id}" data-hold="${r.climate || r.temp || ""}" role="button" aria-label="${esc(r.name)}">
        <rect class="a" x="${x}" y="${y}" width="${w}" height="${h}"/>${label}</g>`;
    });
    const wins = rooms.flatMap((r) => (r.covers || []).filter((cv) => cv.at).map((cv) => {
      const st = this._s(cv.entity);
      const pos = num(st?.attributes?.current_position);
      const color = unavailable(st) ? "var(--dot)" : pos === 0 ? "var(--frost-off)" : "var(--frost)";
      const [x1, y1, x2, y2] = cv.at;
      return `<line class="wmark" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}"/>`;
    }));
    return defs + img + pools.join("") + parts.join("") + wins.join("");
  }

  _planSvg(rooms) {
    const selId = this._room || (this._drawer ? null : this._config.defaultRoom);
    const parts = rooms.map((r) => {
      const [x, y, w, h] = r.rect;
      const lit = r.lightsOn > 0;
      const cls = `room${lit ? " lit" : ""}${r.id === selId ? " sel" : ""}`;
      const big = r.compact ? (w < 40 ? 9 : 12) : h < 45 ? 12 : 17;
      const tx = x + 9, nameY = y + 15;
      const tempY = r.compact ? y + Math.min(h - 8, 34) : y + h - 10;
      const temp = r.t != null ? `<text class="rt" x="${tx}" y="${tempY}" font-size="${big}">${fmt1(r.t)}°</text>` : "";
      const name = r.short ? `<text class="rn" x="${tx}" y="${nameY}" ${r.compact ? 'font-size="6.5"' : ""}>${esc(r.short)}</text>` : "";
      const [bx, by] = r.compact ? [x + w / 2, y + h - 9] : [x + w - 12, y + 11];
      const bulb = (r.lights || []).length ? `<circle class="bulb" cx="${bx}" cy="${by}" r="${lit ? 3.6 : 2.4}"/>` : "";
      return `<g class="${cls}" data-act="room" data-room="${r.id}" data-hold="${r.climate || r.temp || ""}" role="button" aria-label="${esc(r.name)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>${name}${temp}${bulb}</g>`;
    });
    const wins = rooms.flatMap((r) => (r.covers || []).filter((cv) => cv.line).map((cv) => {
      const st = this._s(cv.entity);
      const pos = num(st?.attributes?.current_position);
      const color = unavailable(st) ? "var(--dot)" : pos === 0 ? "var(--frost-off)" : "var(--frost)";
      const [x1, y1, x2, y2] = cv.line;
      return `<line class="win" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" data-act="room" data-room="${r.id}" data-hold="${cv.entity}"/>`;
    }));
    return parts.join("") + wins.join("");
  }

  _sheet(r) {
    if (!r) return "";
    const lightBtns = (r.lights || []).map((id) => {
      const st = this._s(id); const on = isOn(st);
      const name = r.lightNames?.[id] || this._name(id);
      const s = unavailable(st) ? "offline" : on ? "On" : "Off";
      return `<button class="b ctl ${on ? "on" : ""}${this._pend(id, st)}" data-act="toggle" data-e="${id}" data-hold="${id}"><span>${esc(name)}</span><span class="s">${s}</span></button>`;
    }).join("");
    const toggles = (r.toggles || []).map((t) => {
      const st = this._s(t.entity); const on = isOn(st);
      const s = unavailable(st) ? "offline" : on ? "On" : "Off";
      return `<button class="b ctl ${on ? "on" : ""}${this._pend(t.entity, st)}" data-act="toggle" data-e="${t.entity}" data-hold="${t.entity}"><span>${esc(t.name)}</span><span class="s">${s}</span></button>`;
    }).join("");
    const media = (r.media || []).map((id) => {
      const st = this._s(id); if (unavailable(st)) return "";
      const on = st.state !== "off" && st.state !== "standby";
      return `<button class="b ctl ${on ? "on" : ""}${this._pend(id, st)}" data-act="toggle" data-e="${id}" data-hold="${id}"><span>${esc(this._name(id).replace(/^\[TV\] /, ""))}</span><span class="s">${on ? "On" : "Off"}</span></button>`;
    }).join("");
    const covers = (r.covers || []).map((cv) => {
      const st = this._s(cv.entity);
      if (unavailable(st)) return `<div class="box"><span>${esc(cv.name.toLowerCase())}</span> <span class="mut">offline</span></div>`;
      const pos = num(st.attributes.current_position) ?? (st.state === "open" ? 100 : 0);
      return `<div class="box"><div class="row" style="justify-content:space-between;font-size:14px"><span>${esc(cv.name.toLowerCase())}</span><span class="mut">${pos === 0 ? "Closed" : pos === 100 ? "Open" : fmt0(pos) + "%"}</span></div>
        <div class="cover-row">
          <button class="b rnd" data-act="cover" data-srv="close_cover" data-e="${cv.entity}" aria-label="Close ${esc(cv.name)}">${icon("down")}</button>
          <input type="range" min="0" max="100" step="5" value="${pos}" data-act="coverpos" data-e="${cv.entity}" aria-label="Position ${esc(cv.name)}">
          <button class="b rnd" data-act="cover" data-srv="open_cover" data-e="${cv.entity}" aria-label="Open ${esc(cv.name)}">${icon("up")}</button>
        </div></div>`;
    }).join("");
    let climate = "";
    const cl = this._s(r.climate);
    if (r.climate) {
      if (unavailable(cl)) climate = `<div class="box"><span>Climate</span> <span class="mut">offline</span></div>`;
      else {
        const target = num(cl.attributes.temperature);
        const action = cl.attributes.hvac_action === "heating" ? "Heating" : cl.state === "off" ? "Off" : "Target";
        climate = `<div class="box climate"><div style="flex:1;font-size:14px">${r.climate.includes("clima_") ? "Air conditioner" : "Heating"}<div class="mut" style="font-size:12px">${action} ${target != null ? fmt1(target) + "°" : ""}</div></div>
          <button class="b rnd" data-act="temp" data-d="-0.5" data-e="${r.climate}" aria-label="Lower temperature">${icon("minus")}</button>
          <button class="b rnd" data-act="temp" data-d="0.5" data-e="${r.climate}" aria-label="Raise temperature">${icon("plus")}</button></div>`;
      }
    }
    let vac = "";
    if (r.vacuum) {
      const v = this._s(this._config.vacuum);
      if (v && !unavailable(v)) {
        const cleaning = v.state === "cleaning";
        vac = `<div class="box climate"><div style="flex:1;font-size:14px">Vacuum<div class="mut" style="font-size:12px">${esc(VACUUM_TXT[v.state] || v.state)}</div></div>
          <button class="b rnd" data-act="vac" data-srv="${cleaning ? "pause" : "start"}" aria-label="${cleaning ? "Pause" : "Start cleaning"}">${icon(cleaning ? "stop" : "robot")}</button>
          <button class="b rnd" data-act="vac" data-srv="return_to_base" aria-label="Return to dock">${icon("home")}</button></div>`;
      }
    }
    let cam = "";
    const camId = this._camEntity(r.camera);
    const cst = this._s(camId);
    const camGroup = this._camGroups().find((g) => g.name === r.camera || g.entities.includes(r.camera));
    if (cst && camGroup?.live) {
      cam = `<button class="b camlink" data-act="cam" data-e="${camId}">${icon("cam")}<span>Live camera</span></button>`;
    } else if (cst && cst.attributes.entity_picture) {
      cam = `<button class="camtile" data-act="cam" data-e="${camId}" aria-label="Live ${esc(r.name)} camera"><img alt="" src="${esc(cst.attributes.entity_picture)}&t=${Math.floor(Date.now() / 60000)}"><span>Live</span></button>`;
    }
    const hum = r.h != null ? `${fmt0(r.h)}%` : "";
    const close = this._drawer ? `<button class="b sclose" data-act="sheet-close" aria-label="Close room panel">${icon("x", 18)}</button>` : "";
    return `<div class="shead"><h2>${esc(r.name)}</h2><span class="mut" style="font-size:13px">${hum}</span>${close}</div>
      <div class="big" data-act="more" data-e="${r.climate && !unavailable(cl) ? r.climate : r.temp || ""}">${r.t != null ? fmt1(r.t) + "°" : "–"}</div>
      ${lightBtns}${toggles}${media}${climate}${covers}${vac}${cam}`;
  }

  // ---------- cameras ----------
  // A config.cameras entry is {name, entities[]}: the first available entity is used.
  _camGroups() {
    return (this._config.cameras || []).map((c) => (typeof c === "string" ? { name: this._name(c), entities: [c] } : c));
  }
  _camEntity(ref) {
    if (!ref) return null;
    const g = this._camGroups().find((x) => x.name === ref || x.entities.includes(ref));
    const list = g ? g.entities : [ref];
    return list.find((id) => !unavailable(this._s(id))) || null;
  }
  _openCams(entity) {
    this._$("camov").hidden = false;
    this._$("camov").classList.remove("in"); void this._$("camov").offsetWidth; this._$("camov").classList.add("in");
    this._camFull = entity || null;
    this._sig.camgrid = null;
    this._renderCams(true);
  }
  async _liveElement(entity) {
    // HA's "picture-entity" card handles HLS/WebRTC and lazy-loads ha-camera-stream itself
    try {
      if (!this._helpers && window.loadCardHelpers) this._helpers = await window.loadCardHelpers();
      if (this._helpers) {
        const card = await this._helpers.createCardElement({
          type: "picture-entity", entity, camera_view: "live", show_name: false, show_state: false, tap_action: { action: "none" },
        });
        card.hass = this._hass;
        return card;
      }
    } catch (e) { console.warn("home-panel live:", e); }
    const img = document.createElement("img");
    img.src = this._s(entity)?.attributes?.entity_picture || "";
    return img;
  }
  async _renderCams(force) {
    const grid = this._$("camgrid"); const full = this._$("camfull");
    if (this._camFull) {
      grid.hidden = true; full.hidden = false;
      grid.innerHTML = ""; this._sig.camgrid = null; // stop the grid streams
      const g = this._camGroups().find((x) => x.entities.includes(this._camFull));
      this._text("camtitle", g ? g.name : this._name(this._camFull));
      if (force || full.dataset.e !== this._camFull) {
        full.dataset.e = this._camFull;
        full.innerHTML = `<div class="mut">Connecting…</div>`;
        const el = await this._liveElement(this._camFull);
        if (full.dataset.e !== this._camFull) return;
        full.innerHTML = ""; full.appendChild(el);
      }
      const live = full.firstElementChild;
      if (live && "hass" in live) live.hass = this._hass;
      return;
    }
    grid.hidden = false; full.hidden = true; full.innerHTML = ""; delete full.dataset.e;
    this._text("camtitle", "Cameras");
    const tiles = this._camGroups().map((g) => ({ name: g.name, live: !!g.live, id: this._camEntity(g.name) }));
    const sig = tiles.map((t) => t.id).join(",");
    if (force || this._sig.camgrid !== sig) {
      this._sig.camgrid = sig;
      grid.innerHTML = tiles.map((t, i) => {
        const st = this._s(t.id);
        if (!st) return `<div class="camtile off" style="--i:${i}"><div class="camoff">${icon("cam", 28)}<span>Unavailable</span></div><span>${esc(t.name)}</span></div>`;
        if (t.live) return `<button class="camtile live" style="--i:${i}" data-act="cam" data-e="${t.id}"><div class="slot" data-live="${t.id}">Connecting…</div><span>${esc(t.name)}</span></button>`;
        return `<button class="camtile" style="--i:${i}" data-act="cam" data-e="${t.id}"><img alt="" src="${esc(st.attributes.entity_picture)}&t=${Date.now()}"><span>${esc(t.name)}</span></button>`;
      }).join("") || `<div class="mut">No cameras configured</div>`;
      for (const slot of grid.querySelectorAll("[data-live]")) {
        this._liveElement(slot.dataset.live).then((el) => {
          if (!slot.isConnected) return;
          slot.textContent = ""; slot.appendChild(el);
        });
      }
    }
    grid.querySelectorAll("[data-live] > *").forEach((el) => { if ("hass" in el) el.hass = this._hass; });
  }
  _refreshCams() {
    if (!this._hass) return;
    if (!this._$("camov") || this._$("camov").hidden || this._camFull) return;
    // one snapshot at a time: RTSP streams are slow to produce a frame
    const tiles = [...this.shadowRoot.querySelectorAll("#camgrid .camtile[data-e]")];
    if (!tiles.length) return;
    const b = tiles[(this._camRot = ((this._camRot || 0) + 1) % tiles.length)];
    const st = this._s(b.dataset.e); const img = b.querySelector("img");
    if (!st || !img || b._loading) return;
    b._loading = true;
    const next = new Image();
    next.onload = () => { img.src = next.src; b._loading = false; };
    next.onerror = () => { b._loading = false; };
    next.src = `${st.attributes.entity_picture}&t=${Date.now()}`;
  }

  // ---------- events ----------
  // "pending" state between the tap and HA's confirmation (max 6 s)
  _pend(id, st) {
    const p = this._pending?.[id];
    if (!p) return "";
    if (Date.now() - p.at > 6000 || (st && st.last_changed !== p.lc)) { delete this._pending[id]; return ""; }
    return " pending";
  }
  _ripple(e) {
    const btn = e.composedPath().find((n) => n.classList?.contains("b"));
    if (!btn || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = btn.getBoundingClientRect();
    const dot = document.createElement("span");
    dot.className = "rip";
    dot.style.left = `${e.clientX - r.left}px`; dot.style.top = `${e.clientY - r.top}px`;
    dot.style.setProperty("--rs", Math.ceil(Math.max(r.width, r.height) / 6));
    btn.appendChild(dot);
    setTimeout(() => dot.remove(), 650);
  }

  _onPress(e) {
    this._ripple(e);
    const el = e.composedPath().find((n) => n.dataset?.hold);
    if (!el) return;
    clearTimeout(this._pressT);
    this._held = false;
    this._pressT = setTimeout(() => { this._held = true; this._moreInfo(el.dataset.hold); }, 550);
  }

  _onClick(e) {
    clearTimeout(this._pressT);
    if (this._held) { this._held = false; return; }
    const el = e.composedPath().find((n) => n.dataset?.act);
    if (!el) return;
    this._bumpIdle();
    const { act, e: ent } = el.dataset;
    const c = this._config;
    switch (act) {
      case "room":
        this._room = this._drawer && this._room === el.dataset.room ? null : el.dataset.room;
        this._update(); break;
      case "sheet-close": case "planbg":
        if (this._drawer && this._room) { this._room = null; this._update(); }
        break;
      case "stop": break;
      case "menu": this._fire("hass-toggle-menu"); break;
      case "power": this._openPower(); break;
      case "power-close": this._$("powov").hidden = true; break;
      case "energy":
        this._$("powov").hidden = true;
        history.pushState(null, "", "/energy");
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        break;
      case "toggle": {
        const domain = ent.split(".")[0];
        const svc = domain === "media_player" ? "media_player.toggle" : `${domain === "light" || domain === "switch" || domain === "fan" || domain === "humidifier" ? domain : "homeassistant"}.toggle`;
        (this._pending ||= {})[ent] = { at: Date.now(), lc: this._s(ent)?.last_changed };
        el.classList.add("pending");
        setTimeout(() => this._update(), 6100);
        this._call(svc, { entity_id: ent });
        break;
      }
      case "cover": this._call(`cover.${el.dataset.srv}`, { entity_id: ent }); break;
      case "temp": {
        const st = this._s(ent); const cur = num(st?.attributes?.temperature);
        if (cur == null) return;
        const step = st.attributes.target_temp_step || 0.5;
        const next = Math.round((cur + Math.sign(parseFloat(el.dataset.d)) * step) * 10) / 10;
        this._call("climate.set_temperature", { entity_id: ent, temperature: next });
        this._toast(`${this._name(ent)}: ${fmt1(next)}°`);
        break;
      }
      case "vac": this._call(`vacuum.${el.dataset.srv}`, { entity_id: c.vacuum }); break;
      case "more": if (ent) this._moreInfo(ent); break;
      case "theme": {
        const auto = this._s(c.sun)?.state === "below_horizon" ? "night" : "day";
        const next = this._theme() === "night" ? "day" : "night";
        this._themeOverride = next === auto ? null : next;
        this._toast(this._themeOverride ? `${next === "night" ? "Night" : "Day"} theme locked` : "Automatic theme");
        this._update();
        break;
      }
      case "alarm": {
        const a = this._s(c.alarm); if (!a) return;
        if (this._confirm !== "alarm") {
          this._confirm = "alarm"; this._update();
          clearTimeout(this._confirmT);
          this._confirmT = setTimeout(() => { this._confirm = null; this._update(); }, 4000);
          return;
        }
        this._confirm = null; clearTimeout(this._confirmT);
        const armed = a.state.startsWith("armed") || a.state === "triggered" || a.state === "pending";
        if (a.attributes.code_arm_required !== false && a.attributes.code_format) {
          this._toast("A code is required: use the keypad");
          this._moreInfo(c.alarm);
          return;
        }
        this._call(armed ? "alarm_control_panel.alarm_disarm" : "alarm_control_panel.alarm_arm_away", { entity_id: c.alarm });
        break;
      }
      case "scene": {
        const s = c.scenes[+el.dataset.i];
        if (s.open === "cameras") { this._openCams(); break; }
        if (s.open === "saver") { this._showSaver(true); break; }
        const target = s.entity === "@allLights" ? this._allLights() : s.entity;
        this._call(s.service, { entity_id: target }).then(() => {
          this._sceneDone = el.dataset.i; this._update(); this._toast(`${s.label}: done`);
          setTimeout(() => { this._sceneDone = null; this._update(); }, 2500);
        });
        break;
      }
      case "cam": this._openCams(ent); break;
      case "cams-close":
        if (this._camFull) { this._camFull = null; this._renderCams(true); }
        else { this._$("camov").hidden = true; this._$("camfull").innerHTML = ""; this._$("camgrid").innerHTML = ""; this._sig.camgrid = null; }
        break;
    }
  }

  _onChange(e) {
    const el = e.composedPath()[0];
    if (el?.dataset?.act === "coverpos") {
      this._bumpIdle();
      this._call("cover.set_cover_position", { entity_id: el.dataset.e, position: +el.value });
    }
  }
}

if (!customElements.get("home-panel")) customElements.define("home-panel", HomePanel);
