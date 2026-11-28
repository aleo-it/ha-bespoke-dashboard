# Cameras

## Pick the right entities

Homes often expose the same physical camera several times (an RTSP "generic" camera plus the vendor
integration's "clear", "fluent", "snapshots" streams), plus things that are cameras only by domain:
motion-sensor photo cameras, the tablet's own camera. Ask which cameras the user wants and group
entities per physical camera:

```js
cameras: [
  { name: "Living room", live: true, entities: ["camera.living_room_rtsp", "camera.living_room_fluent"] },
  { name: "Front door", entities: ["camera.front_door"] },
]
```

The first available entity wins; unavailable groups show an "Unavailable" tile instead of vanishing.

Find manufacturers/platforms quickly:
`{% for s in states.camera %}{{ s.entity_id }} {{ s.state }} {{ device_attr(s.entity_id,'manufacturer') }}{% endfor %}`
and `integration_entities('generic')` / `integration_entities('reolink')` etc.

## Snapshots vs live

`entity_picture` (camera_proxy) needs a still image. RTSP "generic" cameras without a still-image URL
make HA grab a frame with ffmpeg; it often times out after ~10 s with HTTP 500. That is the usual
"cameras don't work" cause. Test it:

```js
const st = hass.states['camera.x']; const t = performance.now();
const r = await fetch(st.attributes.entity_picture + '&t=' + Date.now()); // 500 after ~10 s = no stills
await hass.callWS({ type: 'camera/capabilities', entity_id: 'camera.x' }); // ['hls','web_rtc']
await hass.callWS({ type: 'camera/stream', entity_id: 'camera.x' });       // HLS url → live works
```

Mark such groups `live: true`: the grid then shows live streams (with a LIVE badge) and the room panel
shows a "Live camera" button instead of a broken thumbnail.

## Rendering live video inside a custom panel

`ha-camera-stream` is lazy-loaded by HA, so `customElements.get('ha-camera-stream')` is usually
undefined in a custom panel. Use HA's card helpers, which load everything (HLS.js / WebRTC):

```js
const helpers = await window.loadCardHelpers();
const card = await helpers.createCardElement({
  type: 'picture-entity', entity, camera_view: 'live', show_name: false, show_state: false, tap_action: { action: 'none' },
});
card.hass = hass; // keep updating .hass on every panel update
```

Stop streams you are not showing (clear the grid when opening the full view, clear everything when the
overlay closes) — a weak tablet cannot decode several streams at once. Refresh snapshot tiles one at a
time (round-robin every few seconds), never all together.

Battery cameras behind a hub go unavailable when the hub drops or privacy mode is on
(`switch.*_privacy_mode`); report that instead of "fixing" the panel.
