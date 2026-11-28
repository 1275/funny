/* =========================================================
   RIZZ QUEST — main.js
   Boot. Shows the title screen, or restores a hot snapshot.
   ========================================================= */
(function (G) {
  "use strict";
  function start(data) {
    G.loadMeta();
    G.ui.init();
    if (data && data.v === 1 && data.p && data.mode !== "dead") {
      G.S = data;
      if (G.S.mode === "combat" && !G.S.cb) G.S.mode = "explore";
      G.ui.startPlay();
    } else {
      G.ui.titleScreen();
    }
    // Keep the run alive across live reloads of the page (if the host supports it).
    try {
      if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => (G.S ? JSON.parse(JSON.stringify(G.S)) : {}));
    } catch (e) { /* not available */ }
    window.addEventListener("pagehide", () => G.saveGame());
    document.addEventListener("visibilitychange", () => { if (document.hidden) G.saveGame(); });
  }
  function boot() {
    try {
      const hot = window.claude && window.claude.hot;
      if (hot && hot.ready) hot.ready(start);
      else start(hot && hot.data ? hot.data : null);
    } catch (e) {
      start(null);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window.G);
