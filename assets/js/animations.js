/* ==========================================================================
   TEENZDEV — GSAP animations
   Runs only when GSAP is present and motion is welcome. Every effect is an
   enhancement: content stays visible without JavaScript or with reduced motion.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || typeof window.gsap === "undefined") {
    root.classList.add("no-gsap");
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      el.style.opacity = "1";
      el.style.visibility = "visible";
    });
    document.querySelectorAll(".hero__line > span").forEach(function (el) {
      el.style.transform = "none";
    });
    return;
  }

  root.classList.remove("no-gsap");
  var gsap = window.gsap;
  var hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";
  if (hasScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  var isDesktop = window.matchMedia("(min-width: 768px)").matches;

  /* ---------- Page entrance ---------- */
  gsap.to(".page-enter", { opacity: 1, duration: 0.6, ease: "power2.out" });

  if (document.querySelector(".site-header")) {
    gsap.to(".site-header", {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: "power3.out",
      delay: 0.05,
    });
  }

  /* ---------- Hero ---------- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var lines = hero.querySelectorAll(".hero__line > span");
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    if (lines.length) {
      tl.to(lines, { y: 0, duration: 1.15, stagger: 0.1 }, 0.1);
    }

    var heroBits = hero.querySelectorAll("[data-hero-fade]");
    if (heroBits.length) {
      tl.fromTo(
        heroBits,
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08 },
        0.35
      );
    }

    var orbit = hero.querySelector(".hero__orbit");
    if (orbit) {
      tl.fromTo(
        orbit,
        { scale: 0.9, autoAlpha: 0, rotate: -6 },
        { scale: 1, autoAlpha: 1, rotate: 0, duration: 1.4, ease: "power3.out" },
        0.25
      );
    }

    var heroImg = hero.querySelector("[data-reveal-img] img");
    if (heroImg) {
      tl.fromTo(
        heroImg,
        { clipPath: "inset(0 0 100% 0)" },
        { clipPath: "inset(0 0 0% 0)", duration: 1.3, ease: "power3.inOut" },
        0.15
      );
    }
  }

  if (!hasScrollTrigger) return;

  /* ---------- Scroll reveals ---------- */
  var revealEls = gsap.utils.toArray("[data-reveal]");
  revealEls.forEach(function (el) {
    gsap.fromTo(
      el,
      { y: 26, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.9,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      }
    );
  });

  /* ---------- Image reveals ---------- */
  gsap.utils.toArray("[data-reveal-img] img").forEach(function (img) {
    if (hero && hero.contains(img)) return;
    gsap.fromTo(
      img,
      { clipPath: "inset(0 0 100% 0)" },
      {
        clipPath: "inset(0 0 0% 0)",
        duration: 1.2,
        ease: "power3.inOut",
        scrollTrigger: { trigger: img, start: "top 90%", once: true },
      }
    );
  });

  /* ---------- Subtle parallax (desktop only) ---------- */
  if (isDesktop) {
    gsap.utils.toArray("[data-parallax]").forEach(function (el) {
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.08;
      gsap.to(el, {
        yPercent: speed * 100,
        ease: "none",
        scrollTrigger: {
          trigger: el.closest("section") || el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    });
  }

  /* ---------- Footer wordmark drift ---------- */
  var wordmark = document.querySelector(".footer-wordmark");
  if (wordmark && isDesktop) {
    gsap.fromTo(
      wordmark,
      { yPercent: 12 },
      {
        yPercent: 0,
        ease: "none",
        scrollTrigger: { trigger: wordmark, start: "top bottom", end: "bottom bottom", scrub: true },
      }
    );
  }
})();
