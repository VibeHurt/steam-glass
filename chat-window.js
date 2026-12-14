(() => {
  if (!window.SteamClient || !/^Win/.test(navigator.platform)) return;

  // Steam's EPopupCreationFlags, also used by its own composited popups.
  const composited = 256;
  const transparentParentWindow = 4194304;
  const marker = Symbol.for("steam-glass.chatWindow");
  // The minimum sizes are stable across locales and saved window dimensions.
  const utilitySizes = new Set(["850x722", "675x500", "600x400", "1000x500", "842x601"]);

  const reducedTransparency = window.matchMedia("(prefers-reduced-transparency: reduce), (forced-colors: active)");

  function install(host) {
    const popupType = host?.g_PopupManager?.constructor;
    const original = popupType?.CreatePopup;
    if (typeof original !== "function") return false;
    if (original[marker]) return true;

    function createPopup(name, options, ...rest) {
      const classes = options?.html_class?.split(/\s+/) ?? [];
      const target = options?.target_browser;
      const inGameOverlay = target && target.m_unPID !== 0 && target.m_nBrowserID !== -1;
      // Steam appends a UID when assigning the native popup name.
      const friends = typeof name === "string" && /^friendslist(?:_uid\d+)?$/.test(name) &&
        classes.includes("SavedDimensionsPopup");
      const chat = typeof name === "string" && name.startsWith("chat_") && classes.includes("ChatPopup");
      // Game Info and Update News have fixed dimensions and no minimum size.
      const size = options?.dimensions;
      const fixedUtility = !options?.minWidth && !options?.minHeight && (
        (size?.width === 600 && size.height === 700) ||
        (size?.width === 706 && size.height === 830)
      );
      const utility = root.classList.contains("steam-glass-acrylic") && classes.includes("ModalDialogPopup") && (
        (typeof name === "string" && name.startsWith("PopupWindow_") &&
          (fixedUtility || utilitySizes.has(`${options?.minWidth}x${options?.minHeight}`))) ||
        (classes.includes("LegacyPopup") && options?.bModal === true)
      );
      if (!reducedTransparency.matches && !inGameOverlay && (friends || chat || utility) && classes.includes("client_chat_frame") &&
          Number.isInteger(options.eCreationFlags)) {
        options = { ...options, eCreationFlags: options.eCreationFlags | composited | transparentParentWindow };
      }
      return original.call(this, name, options, ...rest);
    }

    createPopup[marker] = true;
    popupType.CreatePopup = createPopup;
    return true;
  }

  // The Steam desktop window can be a child of the shared UI context that
  // owns the popup manager. Allow its startup code to finish initializing.
  const root = document.documentElement;
  let attempts = 0;
  function findManager() {
    const local = install(window);
    let owner = false;
    try {
      owner = install(window.opener);
    } catch {
      // A cross-origin opener does not expose the client manager.
    }
    if (!local && !owner && ++attempts < 60) window.setTimeout(findManager, 500);
  }
  findManager();
})();
