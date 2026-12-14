(() => {
  if (!/^Win/.test(navigator.platform) || !window.SteamClient) return;
  const key = Symbol.for("steam-glass.windowsAccent");
  if (document[key]) return;
  document[key] = true;

  // Millennium's "accent" can be customized independently of Windows.
  function apply(colors) {
    const hex = colors?.originalAccent;
    if (typeof hex !== "string" || !/^#[\da-f]{6}([\da-f]{2})?$/i.test(hex)) return false;
    document.documentElement.style.setProperty("--twb-windows-accent", hex.slice(0, 7));
    return true;
  }

  let pending = false;
  async function refresh() {
    if (pending || document.hidden) return;
    pending = true;
    try {
      for (let host = window, depth = 0; host && depth < 3; host = host.opener, depth++) {
        const bridge = host.Millennium;
        if (!bridge?.callServerMethod) continue;
        const reply = await bridge.callServerMethod("core", "Core_GetSystemColors");
        if (apply(typeof reply === "string" ? JSON.parse(reply) : reply)) break;
      }
    } catch {
      // Keep the last known color if the bridge or opener is unavailable.
    } finally {
      pending = false;
    }
  }

  apply(window.PLUGIN_LIST?.core?.accentColor);
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", refresh);
  refresh();
})();
