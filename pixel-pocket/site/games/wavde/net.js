/* Game Store stub for net.js (wavde/games). Online play with a friend is switched off in the
   Game Store: the original connects players' browsers directly over WebRTC using public STUN
   servers, which would share each player's network address with the other. This stub keeps the
   same interface, removes the "Online with a friend" option and its help line, and does nothing else. */
(function (global) {
  "use strict";
  function strip() {
    document.querySelectorAll('option[value="online"]').forEach((o) => o.remove());
    document.querySelectorAll("template").forEach((t) => {
      t.content.querySelectorAll("li").forEach((li) => { if (/online/i.test(li.textContent)) li.remove(); });
    });
  }
  global.Net = {
    supported: false,
    attach() {
      strip();
      return { host() {}, leave() {}, send() {}, connected: () => false, role: () => null };
    },
  };
})(window);
