/* ==========================================================================
   TEENZDEV — Day / night colour mode
   --------------------------------------------------------------------------
   The saved choice lives in localStorage. An inline script in each page head
   sets the light attribute before the first paint, so there is no flash.

   The logo is handled in CSS: the light-mode PNG is shown by the light theme,
   so no image swap is needed here.
   ========================================================================== */

(function () {
  "use strict";

  var STORAGE_KEY = "teenzdev-theme";
  var root = document.documentElement;
  var buttons = document.querySelectorAll("[data-theme-toggle]");

  function savedTheme() {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
    } catch (error) {
      return "dark";
    }
  }

  function paint(theme) {
    var light = theme === "light";
    root.setAttribute("data-theme", light ? "light" : "dark");

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#F7F6F3" : "#0B0C10");

    buttons.forEach(function (button) {
      var text = light ? "Switch to night mode" : "Switch to day mode";
      button.setAttribute("aria-pressed", String(light));
      button.setAttribute("aria-label", text);
      button.setAttribute("title", text);
    });
  }

  function save(theme) {
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch (error) {
      /* Private mode or blocked storage: the choice lasts for this page only. */
    }
  }

  paint(savedTheme());

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      save(next);
      paint(next);
    });
  });
})();
