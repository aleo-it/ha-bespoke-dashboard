# Immich photo screensaver

The panel's screensaver shows an Immich album full screen (crossfade + slow Ken Burns zoom, clock and
weather on a glass card). It talks to **Home Assistant**, never to Immich directly: HA's Immich
integration keeps the API key server-side and exposes albums as a media source. Do not put an Immich
API key in the panel — anyone who can open HA's frontend could read it.

## 1. Set up the Immich integration (the user does this)

Immich can run on another server; HA only needs network access to it.

1. In Immich: avatar › Account settings › API keys › New API key. Permissions the HA integration
   documents (check the current list at home-assistant.io/integrations/immich):
   `asset.read`, `asset.view`, `asset.download`, `album.read`, `person.read`, `tag.read`, `user.read`,
   `server.about`, `server.storage`, `server.versionCheck`, `server.statistics` (admin-only),
   `asset.upload`, `albumAsset.create`. The last two are only for uploads; the docs still list them.
   Immich older than 1.138.0 needs the `all` permission.
2. In HA: Settings › Devices & services › Add integration › Immich.
   URL (or host/port/SSL): the address HA can reach, e.g. `http://192.168.x.y:2283` or
   `https://photos.example.com`. Not `localhost`, no `/api` suffix. Self-signed cert → disable verify SSL.
3. Check: HA › Media › Immich shows the albums.

You must not type the API key for the user. Explain the steps; they enter it.

## 2. Configure the panel

```js
screensaver: { enabled: true, album: "Dashboard", idleMinutes: 3, intervalSeconds: 20, nightDim: 0.6 }
```

Confirm the album exists from the browser console or MCP before deploying:

```js
const h = document.querySelector('home-assistant').hass;
const root = await h.callWS({ type: 'media_source/browse_media', media_content_id: 'media-source://immich' });
// root → one node per Immich account → "albums" / "favorites" / "people" / "tags" → album → images
```

## 3. How the panel uses it

- Browse `media-source://immich`, go to the `albums` node first (browsing people/tags is slow),
  find the album by title, keep `media_class === "image"` children, shuffle.
- For each photo: `media_source/resolve_media` with `expires: 3600` → signed `/immich/...` URL →
  `hass.hassUrl(url)`. Preload with `new Image()` before swapping layers.
- Preload the album list ~3 s after the panel opens so the first photo appears instantly.
- Photos whose aspect ratio differs from the screen by >12% are shown whole on a glass card with a
  blurred, drifting copy of the same photo filling the sides (no black bars, no cropped faces).
- Dismiss on the first `pointerdown`/`touchstart`/`mousedown` and swallow the following click for
  ~700 ms so the tap never reaches the control underneath.
- A "Photos" scene button starts it on demand; the alarm being triggered closes it.

Without the integration the screensaver still works: clock and weather over the drifting background.
