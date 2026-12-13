/* ==========================================================================
   TEENZDEV — Navigation
   Sticky header state, accessible mobile menu, scroll progress, year.
   ========================================================================== */

(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("mobile-menu");
  var progress = document.querySelector(".scroll-progress");
  var lastFocused = null;

  /* ---------- Header background on scroll ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (header && !header.classList.contains("is-open")) {
        header.classList.toggle("is-scrolled", y > 8);
      }
      if (progress) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? Math.min(y / max, 1) : 0;
        progress.style.transform = "scaleX(" + ratio + ")";
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("is-locked", open);
    if (header) header.classList.toggle("is-open", open);

    if (open) {
      lastFocused = document.activeElement;
      var first = menu.querySelector("a, button");
      if (first) window.setTimeout(function () { first.focus(); }, 60);
    } else if (lastFocused) {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  if (toggle && menu) {
    menu.setAttribute("aria-hidden", "true");
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    menu.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
      if (event.key !== "Tab" || !menu.classList.contains("is-open")) return;

      var focusable = menu.querySelectorAll("a[href], button:not([disabled])");
      if (!focusable.length) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900 && menu.classList.contains("is-open")) setMenu(false);
    });
  }

  /* ---------- Animation fallback ----------
     If GSAP never loads (CDN blocked, offline), reveal all content. */
  window.addEventListener("load", function () {
    window.setTimeout(function () {
      if (typeof window.gsap === "undefined") {
        document.documentElement.classList.add("no-gsap");
      }
    }, 1500);
  });

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = String(new Date().getFullYear());
  });

  /* ---------- Smooth in-page anchors (respect reduced motion) ---------- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link || reduce) return;
    var id = link.getAttribute("href");
    if (!id || id === "#") return;
    var target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (history.replaceState) history.replaceState(null, "", id);
  });
})();
