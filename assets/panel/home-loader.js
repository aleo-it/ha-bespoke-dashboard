// Always loads the latest home-panel.js, bypassing the browser cache.
// Kiosk browsers (Fully Kiosk, Android WebView) otherwise keep serving a stale copy
// because panel_custom's module_url never changes.
// The top-level await makes Home Assistant create <home-panel> only once it is defined.
const url = new URL("./home-panel.js", import.meta.url);
url.searchParams.set("t", Date.now().toString(36));
try {
  await import(url.href);
} catch (e) {
  console.error("home-panel: failed to load", e);
}
