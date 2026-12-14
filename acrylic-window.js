(() => {
  if (!/^Win/.test(navigator.platform)) return;

  const marker = Symbol.for("steam-glass.acrylic");
  const desktopNames = /^(?:SP Desktop|friendslist)(?:_uid\d+)?$|^chat_/;
  // Steam's DirectHWND and DirectHWND_Borderless popup types.
  const nativeWindowTypes = new Set([3, 4]);
  // Identify windows by their content so translated titles work as well.
  const utilityContent = [
    "._31Kkeb6BIUOVu8QL-dgtY- ._2JQwVCR2d_haTggP2MFPQ4", // Update News browser host
    "._2TAQYpbxatDYN3Ex76KX5u, .q5OA-x6LcVkvtLCGp-8JC, .FFIKUQ7BGKw6vO1voazlr, ._3v2Gg_GCpLHpHQDLFQ7cvI.hYVp3sXyS0uYfJnzVoK-m", // Help menu dialogs
    "._5FicoanuNlrOvwQ3dkOVm", // Steam Settings title bar
    "._21_rrXIoZ7yQbc0u7rhvkP", // Recordings & Screenshots
    "._2p9h7sf5EGrEVlsWxtvUPH .ClipManager",
    "._1tQy-wDVMFDobGfNObgSHR", // Add Non-Steam Game
    "._2rxrVvbku0AC8Qbequ4-z9", // Game Servers
    "._1J28NGrw629-j5cVtncv_", // Game Info
    "._1FyBL6obxHQ2Z2CsaV2Gbz:not(.HkTNMTzgCdY-DINJyKsGL)", // Game Properties
    ".GenericConfirmDialog:is(.YmQ9vcw08n7STkTEQLiYW, ._2siQZCB9yAOkiG8N-zRZEe)",
  ].join(", ");
  const transparencyQuery = "(prefers-reduced-transparency: reduce), (forced-colors: active)";

  function decodeReply(reply) {
    if (typeof reply !== "string") return reply;
    try {
      return JSON.parse(reply);
    } catch {
      return reply;
    }
  }

  function findBridge(host) {
    for (let context = host, depth = 0; context && depth < 3; depth++) {
      try {
        if (typeof context.Millennium?.callServerMethod === "function") return context.Millennium;
        context = context.opener;
      } catch {
        break;
      }
    }
    if (typeof window.Millennium?.callServerMethod === "function") return window.Millennium;
  }

  function watch(host, popupWindow, name, utility = false) {
    if (!popupWindow || popupWindow.closed) return;
    let document;
    try {
      document = popupWindow.document;
    } catch {
      // A popup may already have navigated to another origin.
      return;
    }
    if (!document || document[marker]) return;
    document[marker] = true;
    const reducedTransparency = popupWindow.matchMedia(transparencyQuery);
    let attempts = 0;
    let running = false;
    let applied = false;
    let lastWarning;

    function connect() {
      if (utility) document.documentElement.setAttribute("data-twb-utility-window", "");
      reducedTransparency.addEventListener("change", schedule);
      popupWindow.addEventListener("focus", schedule);
      document.addEventListener("visibilitychange", schedule);
      popupWindow.addEventListener("message", ({ data }) => {
        if (data === "window_restored" || data === "popup-created") schedule();
      });
      schedule();
    }
    // A theme script can run before Steam has mounted the utility UI.
    if (utility && !document.querySelector(utilityContent)) {
      const observer = new popupWindow.MutationObserver(() => {
        if (!document.querySelector(utilityContent)) return;
        observer.disconnect();
        popupWindow.clearTimeout(deadline);
        connect();
      });
      // Unrelated modals also receive this script. Stop scanning them after startup.
      const deadline = popupWindow.setTimeout(() => observer.disconnect(), 15000);
      observer.observe(document, { childList: true, subtree: true });
    } else {
      connect();
    }

    function schedule() {
      if (applied || running || popupWindow.closed || reducedTransparency.matches) return;
      running = true;
      attempts = 0;
      host.setTimeout(apply, 250);
    }

    async function apply() {
      if (popupWindow.closed || reducedTransparency.matches) {
        running = false;
        return;
      }
      const title = document.title;
      const rpc = findBridge(host);
      let failure = "Millennium backend is unavailable.";
      if (title && typeof rpc?.callServerMethod === "function") {
        try {
          const reply = decodeReply(await rpc.callServerMethod("steam-glass-acrylic", "ApplyWindowAcrylic", [title]));
          if (reply === true && !popupWindow.closed && !reducedTransparency.matches && document.title === title) {
            applied = true;
            running = false;
            document.documentElement.setAttribute("data-twb-acrylic", "");
            return;
          }
          failure = typeof reply === "string" ? reply : "Windows rejected the blur request.";
        } catch (error) {
          failure = error?.message ?? failure;
        }
      }
      if (popupWindow.closed || reducedTransparency.matches) {
        running = false;
        return;
      }
      if (++attempts < 5) {
        host.setTimeout(apply, 500);
      } else {
        running = false;
        if (lastWarning !== failure) {
          lastWarning = failure;
          console.warn("[Translucent Windows Blur]", name, failure);
        }
      }
    }
  }

  function watchDesktop(host, popup) {
    const name = popup?.GetName?.();
    if (typeof name !== "string" || !desktopNames.test(name)) return;
    const requestedType = popup.params?.browserType;
    if (requestedType != null && !nativeWindowTypes.has(requestedType)) return;
    const browser = popup.browser_info;
    if (requestedType == null && browser &&
        !nativeWindowTypes.has(browser.m_eBrowserType) && browser.m_unPID !== 0 && browser.m_nBrowserID !== -1) return;
    watch(host, popup.window, name);
  }

  function attach(host) {
    const manager = host?.g_PopupManager;
    if (!manager?.AddPopupCreatedCallback || !manager.GetPopups) return false;
    if (manager[marker]) return true;
    manager[marker] = true;
    const watchPopup = (popup) => watchDesktop(host, popup);
    manager.AddPopupCreatedCallback(watchPopup);
    for (const popup of manager.GetPopups()) watchPopup(popup);
    return true;
  }

  if (document.documentElement.classList.contains("ModalDialogPopup") ||
      document.body?.classList.contains("ModalDialogBody")) {
    watch(window, window, "Steam utility window", true);
    return;
  }
  if (!window.SteamClient) return;

  let attempts = 0;
  function findManager() {
    const local = attach(window);
    let owner = false;
    try {
      owner = attach(window.opener);
    } catch {
      // A cross-origin opener cannot expose its popup manager.
    }
    if (!local && !owner && ++attempts < 60) window.setTimeout(findManager, 500);
  }
  findManager();
})();
