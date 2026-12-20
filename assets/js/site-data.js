/* ==========================================================================
   TEENZDEV — Public data layer (Supabase)
   --------------------------------------------------------------------------
   Reads the published content that the admin panel manages: theme colours,
   homepage copy, services, testimonials, SEO and contact details.

   If Supabase is not configured, has no data, or the request fails, the pages
   keep their built-in HTML. Nothing is invented and nothing is faked.
   ========================================================================== */

(function () {
  "use strict";

  var config = (window.TEENZDEV && window.TEENZDEV.supabase) || {};
  var url = config.url || "";
  var key = config.anonKey || "";
  var ready = Boolean(url && key);
  var CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

  window.TEENZDEV_CMS = { ready: ready, settings: null, loaded: false };

  var DEFAULT_THEME = {
    bg: "#0b0c10",
    surface: "#171922",
    text: "#f5f5f7",
    muted: "#a1a1aa",
    accent: "#9b83ff",
    secondary: "#f5f5f7",
  };

  var ICONS = {
    code: '<path d="m11 10-6 6 6 6M21 10l6 6-6 6M18 7l-4 18" stroke-linecap="round" stroke-linejoin="round"/>',
    cart: '<path d="M6 11h20l-1.6 13.2a2 2 0 0 1-2 1.8H9.6a2 2 0 0 1-2-1.8L6 11Z" stroke-linejoin="round"/><path d="M11 11a5 5 0 0 1 10 0" stroke-linecap="round"/>',
    layout: '<rect x="5" y="6" width="22" height="20" rx="3"/><path d="M5 12h22M11 12v14" stroke-linecap="round"/>',
    refresh: '<path d="M25 15a9 9 0 1 0-2.6 7.4" stroke-linecap="round"/><path d="M25 8v7h-7" stroke-linecap="round" stroke-linejoin="round"/>',
    gauge: '<path d="M6 22a10 10 0 1 1 20 0" stroke-linecap="round"/><path d="m16 20 6-8" stroke-linecap="round"/><circle cx="16" cy="21" r="1.8" fill="currentColor" stroke="none"/>',
    search: '<circle cx="14" cy="14" r="7"/><path d="m20 20 6 6" stroke-linecap="round"/>',
    wrench: '<path d="M22 6a7 7 0 0 0-9 9l-7 7 4 4 7-7a7 7 0 0 0 9-9l-4 4-3-3 3-4Z" stroke-linejoin="round"/>',
    pen: '<path d="M23 6 9 20l-4 1 1-4L20 3l3 3Z" stroke-linejoin="round"/><path d="m17 6 3 3" stroke-linecap="round"/>',
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function hexToRgb(hex) {
    var clean = String(hex || "").replace("#", "").trim();
    if (clean.length === 3) {
      clean = clean.split("").map(function (c) { return c + c; }).join("");
    }
    if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function rgba(hex, alpha) {
    var rgb = hexToRgb(hex);
    if (!rgb) return "";
    return "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", " + alpha + ")";
  }

  function shade(hex, amount) {
    var rgb = hexToRgb(hex);
    if (!rgb) return hex;
    var mix = function (c) {
      var next = amount > 0 ? c + (255 - c) * amount : c * (1 + amount);
      return Math.max(0, Math.min(255, Math.round(next)));
    };
    return "rgb(" + mix(rgb.r) + ", " + mix(rgb.g) + ", " + mix(rgb.b) + ")";
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    var t = Object.assign({}, DEFAULT_THEME, theme || {});
    var root = document.documentElement.style;
    root.setProperty("--bg", t.bg);
    root.setProperty("--bg-soft", shade(t.bg, 0.04));
    root.setProperty("--card", t.surface);
    root.setProperty("--card-hover", shade(t.surface, 0.05));
    root.setProperty("--text", t.text);
    root.setProperty("--muted", t.muted);
    root.setProperty("--accent", t.accent);
    root.setProperty("--accent-soft", rgba(t.accent, 0.12));
    root.setProperty("--accent-line", rgba(t.accent, 0.35));
    root.setProperty("--border", shade(t.surface, 0.16));
    root.setProperty("--border-soft", rgba(shade(t.surface, 0.16), 0.6));
    root.setProperty("--secondary", t.secondary);

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
  }

  /* ---------- Copy ---------- */
  function setText(selector, value) {
    if (!value) return;
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
    });
  }

  /* New hero lines use the CSS start state (translateY(110%)). The first GSAP
     animation has already run on the old lines, so show the new lines here
     with inline styles. CSS rules lose to inline styles. */
  function revealHeadline(headline) {
    headline.querySelectorAll(".hero__line > span").forEach(function (span) {
      span.style.transform = "none";
      span.style.opacity = "1";
      span.style.visibility = "visible";
    });
  }

  function applyContent(content) {
    if (!content) return;

    var headline = document.querySelector(".hero__title");
    if (headline && content.hero_headline) {
      var lines = String(content.hero_headline).split("\n").filter(function (line) {
        return line.trim() !== "";
      });
      var spans = headline.querySelectorAll(".hero__line > span");
      var currentLines = Array.prototype.map.call(spans, function (node) {
        return node.textContent.trim();
      });
      if (lines.join("\n") !== currentLines.join("\n")) {
        if (spans.length === lines.length) {
          // Same number of lines: change the text in place. The old nodes keep
          // the finished GSAP state, so the headline stays visible.
          lines.forEach(function (line, index) {
            spans[index].textContent = line;
            spans[index].className = index === 1 ? "hero__accent" : "";
          });
        } else {
          headline.innerHTML = lines.map(function (line, index) {
            var inner = index === 1
              ? '<span class="hero__accent">' + escapeHtml(line) + "</span>"
              : escapeHtml(line);
            return '<span class="hero__line"><span>' + inner + "</span></span>";
          }).join("");
          revealHeadline(headline);
        }
      }
    }

    setText(".hero__desc", content.hero_description);
    setText(".brand__tag, .footer-brand__tag", content.tagline);

    var why = document.getElementById("why-title");
    if (why && content.about_heading) why.textContent = content.about_heading;
    var lede = document.querySelector(".why__intro .lede");
    if (lede && content.about_text) lede.textContent = content.about_text;

    document.querySelectorAll('[data-cta="primary"]').forEach(function (node) {
      if (content.cta_primary_label) {
        var label = node.querySelector(".btn__label") || node;
        var textNode = node.querySelector(".btn__label");
        if (textNode) textNode.textContent = content.cta_primary_label;
        else if (label.childNodes.length) {
          // Keep the arrow icon, replace only the first text node.
          for (var i = 0; i < node.childNodes.length; i += 1) {
            if (node.childNodes[i].nodeType === 3 && node.childNodes[i].textContent.trim()) {
              node.childNodes[i].textContent = " " + content.cta_primary_label + " ";
              break;
            }
          }
        }
      }
      if (content.cta_primary_url) node.setAttribute("href", content.cta_primary_url);
    });

    document.querySelectorAll('[data-cta="secondary"]').forEach(function (node) {
      if (content.cta_secondary_url) node.setAttribute("href", content.cta_secondary_url);
      if (content.cta_secondary_label) {
        for (var i = 0; i < node.childNodes.length; i += 1) {
          if (node.childNodes[i].nodeType === 3 && node.childNodes[i].textContent.trim()) {
            node.childNodes[i].textContent = " " + content.cta_secondary_label + " ";
            break;
          }
        }
      }
    });

    if (content.hero_image_url) {
      var host = document.querySelector(".hero__visual");
      if (host) {
        var img = host.querySelector("[data-hero-image]");
        if (!img) {
          img = document.createElement("img");
          img.setAttribute("data-hero-image", "");
          img.setAttribute("alt", "TEENZDEV studio work preview");
          img.width = 720;
          img.height = 720;
          img.loading = "eager";
          host.appendChild(img);
        }
        img.src = content.hero_image_url;
        img.hidden = false;
        host.classList.add("has-image");
      }
    }
  }

  /* ---------- SEO ---------- */
  function applySeo(seo) {
    if (!seo) return;
    var isHome = /(\/|index\.html)$/.test(window.location.pathname);

    if (isHome && seo.default_title) {
      document.title = seo.default_title;
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", seo.default_title);
      var twTitle = document.querySelector('meta[name="twitter:title"]');
      if (twTitle) twTitle.setAttribute("content", seo.default_title);
    }
    if (isHome && seo.default_description) {
      var meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", seo.default_description);
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", seo.default_description);
    }
    if (seo.og_image_url) {
      document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]').forEach(function (node) {
        node.setAttribute("content", seo.og_image_url);
      });
    }
    if (seo.favicon_url) {
      document.querySelectorAll('link[rel="icon"]').forEach(function (node) {
        if (node.type === "image/svg+xml") return;
        node.setAttribute("href", seo.favicon_url);
      });
      var apple = document.querySelector('link[rel="apple-touch-icon"]');
      if (apple) apple.setAttribute("href", seo.favicon_url);
    }
  }

  /* ---------- Contact details ---------- */
  function applyContact(contact) {
    if (!contact) return;
    var fallback = (window.TEENZDEV && window.TEENZDEV.contact) || {};

    // Old placeholder values in the database must not replace the real
    // contact details that are set in config.js and in the HTML.
    var email = String(contact.email || "").trim();
    if (/^(hello@teenzdev\.com|you@example\.com)$/i.test(email)) email = fallback.email || "";
    if (email) {
      document.querySelectorAll("[data-email]").forEach(function (node) {
        node.setAttribute("href", "mailto:" + email);
        if (node.hasAttribute("data-email-text")) node.textContent = email;
      });
    }
    var digits = String(contact.whatsapp || "").replace(/[^\d]/g, "");
    if (!digits) digits = String(fallback.whatsapp || "").replace(/[^\d]/g, "");
    document.querySelectorAll("[data-whatsapp]").forEach(function (node) {
      if (digits) {
        node.setAttribute("href", "https://wa.me/" + digits);
        node.hidden = false;
      } else {
        node.hidden = true;
      }
    });
    if (contact.instagram) {
      document.querySelectorAll("[data-instagram]").forEach(function (node) {
        node.setAttribute("href", contact.instagram);
        node.hidden = false;
      });
    }
  }

  /* ---------- Services ---------- */
  function renderServices(services) {
    var grid = document.querySelector("[data-services-grid]");
    if (!grid || !services || !services.length) return;
    grid.innerHTML = services.map(function (service, index) {
      var icon = ICONS[service.icon] || ICONS.code;
      return (
        '<article class="service-card">' +
          '<div class="service-card__top">' +
            '<span class="service-card__num">' + String(index + 1).padStart(2, "0") + "</span>" +
            '<svg class="service-card__icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">' + icon + "</svg>" +
          "</div>" +
          "<h3 class=\"service-card__title\">" + escapeHtml(service.title) + "</h3>" +
          '<p class="service-card__text">' + escapeHtml(service.description) + "</p>" +
          '<div class="service-card__foot">' +
            '<a class="service-card__link" href="services.html#' + escapeHtml(service.slug) + '">Learn more ' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
            "</a>" +
          "</div>" +
        "</article>"
      );
    }).join("");
    grid.classList.add("is-cms");
  }

  /* ---------- Testimonials ---------- */
  function renderTestimonials(items) {
    var section = document.querySelector("[data-testimonials-section]");
    var list = document.querySelector("[data-testimonials-list]");
    if (!section || !list || !items || !items.length) return;
    list.innerHTML = items.map(function (item) {
      return (
        '<figure class="testimonial">' +
          '<svg class="testimonial__mark" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M12 9c-4 2-6 5-6 9v5h8v-8H9c0-2 .8-3.4 3-4V9ZM26 9c-4 2-6 5-6 9v5h8v-8h-5c0-2 .8-3.4 3-4V9Z" stroke-linejoin="round"/></svg>' +
          '<blockquote class="testimonial__quote">' + escapeHtml(item.quote) + "</blockquote>" +
          '<figcaption class="testimonial__meta">' +
            "<span>" + escapeHtml(item.client_name) + "</span>" +
            (item.role ? '<span class="testimonial__role">' + escapeHtml(item.role) + "</span>" : "") +
          "</figcaption>" +
        "</figure>"
      );
    }).join("");
    section.hidden = false;
  }

  /* ---------- Apply ---------- */
  function applyData(data) {
    var settings = data && data.settings;
    if (settings) {
      applyTheme(settings.theme);
      applyContent(settings.content);
      applySeo(settings.seo);
      applyContact(settings.contact);
    }
    if (data && data.services) renderServices(data.services);
    if (data && data.testimonials) renderTestimonials(data.testimonials);
  }

  /* ---------- Load ---------- */
  function load() {
    if (!ready) return Promise.resolve(null);

    return import(CDN)
      .then(function (module) {
        var client = module.createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
        });

        var settingsQuery = client.from("site_settings").select("*").eq("id", 1).maybeSingle();
        var projectsQuery = client.from("projects").select("*").eq("status", "published").order("sort_order");
        var servicesQuery = client.from("services").select("*").eq("status", "published").order("sort_order");
        var testimonialsQuery = client.from("testimonials").select("*").eq("status", "published").order("sort_order");

        return Promise.all([settingsQuery, projectsQuery, servicesQuery, testimonialsQuery]);
      })
      .then(function (results) {
        var settings = results[0].data;
        var projects = results[1].data || [];
        var services = results[2].data || [];
        var testimonials = results[3].data || [];

        window.TEENZDEV_CMS = {
          ready: true,
          loaded: true,
          settings: settings,
          projects: projects,
          services: services,
          testimonials: testimonials,
        };

        applyData({ settings, services, testimonials });

        document.dispatchEvent(new CustomEvent("teenz:cms", { detail: window.TEENZDEV_CMS }));
        return window.TEENZDEV_CMS;
      })
      .catch(function (error) {
        // A network or RLS failure must never break the page.
        window.TEENZDEV_CMS.loaded = true;
        window.TEENZDEV_CMS.error = error && error.message ? error.message : "Request failed";
        document.dispatchEvent(new CustomEvent("teenz:cms", { detail: window.TEENZDEV_CMS }));
        return null;
      });
  }

  window.TeenzData = {
    load: load,
    apply: applyData,
    applyTheme: applyTheme,
    hexToRgb: hexToRgb,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();
