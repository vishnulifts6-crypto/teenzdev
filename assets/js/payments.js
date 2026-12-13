/* ==========================================================================
   TEENZDEV — Payment links
   --------------------------------------------------------------------------
   Razorpay Payment Pages and Stripe Payment Links are hosted checkout pages.
   Put their public URLs in config.js (payments.razorpay / payments.stripe).
   Nothing is charged until a real link exists, and this page never asks for
   card details.
   ========================================================================== */

(function () {
  "use strict";

  var config = window.TEENZDEV || {};
  var payments = config.payments || {};

  ["razorpay", "stripe"].forEach(function (key) {
    var button = document.querySelector('[data-payment="' + key + '"]');
    var note = document.querySelector('[data-payment-note="' + key + '"]');
    var entry = payments[key] || {};
    var link = String(entry.link || "").trim();
    var label = entry.label || (key === "razorpay" ? "Razorpay" : "Stripe");

    if (!button) return;

    if (/^https:\/\//i.test(link)) {
      button.href = link;
      button.hidden = false;
      button.removeAttribute("aria-disabled");
      button.setAttribute("target", "_blank");
      button.setAttribute("rel", "noopener noreferrer");
      if (note) {
        note.textContent = "Opens the secure " + label + " payment page in a new tab.";
      }
    } else {
      button.hidden = true;
      button.setAttribute("aria-disabled", "true");
      if (note) {
        note.textContent =
          label + " is not set up yet. Add a secure payment link in assets/js/config.js.";
      }
    }
  });
})();
