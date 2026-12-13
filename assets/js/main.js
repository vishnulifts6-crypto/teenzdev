/* ==========================================================================
   TEENZDEV — Shared UI behaviour
   FAQ accordion, small progressive enhancements.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq__trigger").forEach(function (trigger) {
    var panel = document.getElementById(trigger.getAttribute("aria-controls"));
    if (!panel) return;

    trigger.addEventListener("click", function () {
      var open = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!open));
      if (open) {
        panel.removeAttribute("data-open");
      } else {
        panel.setAttribute("data-open", "true");
      }
    });
  });

  /* ---------- WhatsApp link (only when configured) ---------- */
  var config = window.TEENZDEV || {};
  var whatsapp = config.contact && config.contact.whatsapp;
  document.querySelectorAll("[data-whatsapp]").forEach(function (node) {
    if (whatsapp) {
      node.href = "https://wa.me/" + String(whatsapp).replace(/[^\d]/g, "");
      node.hidden = false;
    } else {
      node.hidden = true;
    }
  });

  document.querySelectorAll("[data-email]").forEach(function (node) {
    var email = config.contact && config.contact.email;
    if (!email) return;
    node.href = "mailto:" + email;
    if (node.hasAttribute("data-email-text")) node.textContent = email;
  });

  /* ---------- Project type prefill from ?service= ---------- */
  var params = new URLSearchParams(window.location.search);
  var requested = params.get("service");
  if (requested) {
    var select = document.getElementById("project-type");
    if (select) {
      var match = Array.prototype.slice.call(select.options).filter(function (option) {
        return option.value === requested;
      });
      if (match.length) select.value = requested;
    }
  }
})();
