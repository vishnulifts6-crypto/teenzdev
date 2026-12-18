/* ==========================================================================
   TEENZDEV — Projects
   Category filtering (work page), the reusable project detail page, and the
   featured grid on the homepage.

   Content comes from the admin panel (Supabase) when it is configured and has
   published projects. Otherwise the built-in live projects below are used,
   so the site keeps its content without a backend.
   ========================================================================== */

(function () {
  "use strict";

  var PROJECTS = {
    "sharma-furniture": {
      title: "Sharma Furniture",
      category: "Business Websites",
      categoryKey: "business",
      year: "2026",
      status: "Live project",
      client: "Sharma Furniture",
      summary: "A complete furniture store website with a bold hero, product collection and enquiry form, designed and built by TEENZDEV.",
      overview: [
        "Sharma Furniture needed a website that makes a premium furniture range easy to browse. The homepage opens with a strong hero image and headline, then moves into trust points, featured products and a simple contact form.",
        "The full website was designed and built by TEENZDEV: the layout, the dark-and-gold look, the product cards and the responsive structure that carries the page from desktop to phone.",
      ],
      design: "A deep black canvas with warm gold accents, bold display type and large product photography. Clear sections keep the range easy to scan and the enquiry button always in reach.",
      development: "Built with semantic HTML5, modern CSS and JavaScript. The page is light, loads fast and works on phones, tablets and desktops. The site is live and hosted on Vercel.",
      tech: ["HTML5", "CSS3", "JavaScript", "Responsive design"],
      services: ["Website Development"],
      image: "assets/images/projects/sharma-furniture.jpg",
      detail: "assets/images/projects/sharma-furniture-detail-1.jpg",
      liveUrl: "https://sharmafurniture.vercel.app/",
      concept: false,
    },
    "gaming-circles": {
      title: "Gaming Circles",
      category: "Gaming Websites",
      categoryKey: "gaming",
      year: "2026",
      status: "Live project",
      client: "Gaming Circles",
      summary: "A bold gaming centre website with RTX gaming PCs, PS5 consoles, VR stations, pricing plans and a session booking form.",
      overview: [
        "Gaming Circles is a gaming centre in Chennai. The website shows its high-end PCs, PS5 consoles and VR stations, then moves into popular games, customer reviews, setup details, pricing plans and common questions. A session booking form sits in the contact section.",
        "The whole website was designed and built by TEENZDEV: the layout, the racing display type, the neon green accent and the sections that carry a visitor from the first screen to a booking.",
      ],
      design: "A deep navy canvas with a bright neon green accent and a wide display typeface. The hero puts the brand name first, with two clear buttons: Book Now and Explore Games.",
      development: "Built with semantic HTML5, modern CSS and JavaScript. The page uses a clear section structure, an FAQ block and a booking form, and works on phones, tablets and desktops. The site is live and hosted on Vercel.",
      tech: ["HTML5", "CSS3", "JavaScript", "Responsive design"],
      services: ["Website Development"],
      image: "assets/images/projects/gaming-circles.jpg",
      detail: "assets/images/projects/gaming-circles-detail-1.jpg",
      liveUrl: "https://gamingcircles.vercel.app/",
      concept: false,
    },
    "o2-fitness": {
      title: "O2 Fitness",
      category: "Fitness Websites",
      categoryKey: "fitness",
      year: "2026",
      status: "Live project",
      client: "O2 Fitness",
      summary: "A premium training studio website with a bold hero, membership plan, six training services and a clear join path.",
      overview: [
        "O2 Fitness is a premium training studio. The homepage opens with a large bold headline, studio numbers and two clear buttons. Below it, a membership card and a personal coaching card sit side by side, followed by the six training services the studio offers.",
        "The whole website was designed and built by TEENZDEV: the layout, the violet and lime colour system, the membership card and the responsive structure that carries the page from desktop to phone.",
      ],
      design: "A dark violet canvas with a bright lime accent and large bold type. Rounded cards hold the membership plan and the coaching offer, so each option is easy to compare.",
      development: "Built with semantic HTML5, modern CSS and JavaScript. The page is light, loads fast and works on phones, tablets and desktops. The site is live and hosted on Vercel.",
      tech: ["HTML5", "CSS3", "JavaScript", "Responsive design"],
      services: ["Website Development"],
      image: "assets/images/projects/o2-fitness.jpg",
      detail: "assets/images/projects/o2-fitness-detail-1.jpg",
      liveUrl: "https://o2fitnessreplica.vercel.app/",
      concept: false,
    },
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function cms() {
    return window.TEENZDEV_CMS && window.TEENZDEV_CMS.loaded ? window.TEENZDEV_CMS : null;
  }

  function paragraphs(text) {
    return String(text || "")
      .split(/\n{2,}/)
      .map(function (part) { return part.trim(); })
      .filter(Boolean);
  }

  function fromRow(row) {
    return {
      slug: row.slug,
      title: row.title,
      category: row.category_label || row.category || "Project",
      categoryKey: row.category,
      year: row.year || "",
      status: row.live_url ? "Live project" : "Concept project",
      summary: row.summary || "",
      overview: paragraphs(row.description),
      design: "",
      development: "",
      tech: row.tags || [],
      services: [],
      image: row.image_url || "assets/images/projects/placeholder.svg",
      mobile: row.image_url || "assets/images/projects/placeholder.svg",
      liveUrl: row.live_url || "",
      concept: !row.live_url,
    };
  }

  /* Returns the published admin projects, or the built-in projects. */
  function projectList() {
    var data = cms();
    if (data && data.projects && data.projects.length) {
      return data.projects.map(fromRow);
    }
    return Object.keys(PROJECTS).map(function (slug) {
      var raw = PROJECTS[slug];
      var project = Object.assign({}, raw, {
        slug: slug,
        categoryKey: raw.categoryKey || "",
        concept: !raw.liveUrl,
        liveUrl: raw.liveUrl || "",
      });
      return project;
    });
  }

  function findProject(list, slug) {
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].slug === slug) return list[i];
    }
    return null;
  }

  /* ---------- Card markup ---------- */
  function card(project, eager) {
    var href = "project-details.html?project=" + encodeURIComponent(project.slug);
    var tag = project.concept ? "Concept" : "Live";
    var meta = [project.category];
    if (project.year) meta.push(project.year);
    return (
      '<article class="project-card" data-project-card data-category="' +
        escapeHtml(project.categoryKey || "") + '">' +
        '<a class="project-card__media" href="' + href + '" aria-label="View the ' + escapeHtml(project.title) + ' project">' +
          '<span class="project-card__tag">' + tag + "</span>" +
          '<img src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.title) + " website preview" +
            '" width="1200" height="900" ' + (eager ? 'fetchpriority="high"' : 'loading="lazy"') + ' decoding="async">' +
        "</a>" +
        '<div class="project-card__body">' +
          '<p class="project-card__meta"><span>' + escapeHtml(meta.join(" · ")) + "</span></p>" +
          '<h3 class="project-card__title"><a href="' + href + '">' + escapeHtml(project.title) + "</a></h3>" +
          '<p class="project-card__desc">' + escapeHtml(project.summary) + "</p>" +
          '<span class="project-card__cta">View project ' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          "</span>" +
        "</div>" +
      "</article>"
    );
  }

  /* ---------- Homepage featured grid ---------- */
  function renderHome() {
    var grid = document.querySelector("[data-home-projects]");
    if (!grid) return;
    var data = cms();
    if (!data || !data.projects || !data.projects.length) return;
    var rows = data.projects.slice();
    rows.sort(function (a, b) {
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (a.sort_order - b.sort_order);
    });
    grid.innerHTML = rows.slice(0, 3).map(function (row, index) {
      return card(fromRow(row), index === 0);
    }).join("");
  }

  /* ---------- Work page ---------- */
  var workBound = false;

  function renderWork() {
    var grid = document.querySelector(".work-grid");
    var filterBar = document.querySelector("[data-filters]");
    if (!grid || !filterBar) return;
    var data = cms();
    if (!data || !data.projects || !data.projects.length) return;

    var projects = data.projects.map(fromRow);
    grid.innerHTML = projects.map(function (project) {
      return card(project, false);
    }).join("");

    var groups = [];
    projects.forEach(function (project) {
      var key = project.categoryKey || "other";
      var existing = groups.filter(function (group) { return group.key === key; })[0];
      if (existing) existing.count += 1;
      else groups.push({ key: key, label: project.category, count: 1 });
    });
    groups.sort(function (a, b) { return a.label.localeCompare(b.label); });

    filterBar.innerHTML =
      '<button class="filter" type="button" data-filter="all" aria-pressed="true">All <span>' +
      String(projects.length).padStart(2, "0") + "</span></button>" +
      groups.map(function (group) {
        return '<button class="filter" type="button" data-filter="' + escapeHtml(group.key) +
          '" aria-pressed="false">' + escapeHtml(group.label) + " <span>" +
          String(group.count).padStart(2, "0") + "</span></button>";
      }).join("");

    var meta = document.querySelector(".page-hero__meta");
    if (meta) {
      meta.textContent = projects.length + (projects.length === 1 ? " project" : " projects") +
        " · " + groups.length + (groups.length === 1 ? " category" : " categories");
    }

    bindWorkFilters();
  }

  function bindWorkFilters() {
    var filterBar = document.querySelector("[data-filters]");
    if (!filterBar) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]"));
    var countNode = document.querySelector("[data-work-count]");
    var emptyNode = document.querySelector("[data-work-empty]");
    var buttons = Array.prototype.slice.call(filterBar.querySelectorAll("[data-filter]"));
    workBound = true;

    function applyFilter(filter) {
      var shown = 0;
      cards.forEach(function (item) {
        var match = filter === "all" || item.getAttribute("data-category") === filter;
        item.hidden = !match;
        if (match) {
          shown += 1;
          if (window.gsap && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            window.gsap.fromTo(item, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, ease: "power2.out", overwrite: true });
          }
        }
      });
      buttons.forEach(function (button) {
        button.setAttribute("aria-pressed", String(button.getAttribute("data-filter") === filter));
      });
      if (countNode) countNode.textContent = shown + (shown === 1 ? " project" : " projects");
      if (emptyNode) emptyNode.hidden = shown !== 0;
    }

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        applyFilter(button.getAttribute("data-filter"));
      });
    });

    var params = new URLSearchParams(window.location.search);
    var initial = params.get("category");
    var valid = buttons.some(function (button) {
      return button.getAttribute("data-filter") === initial;
    });
    applyFilter(valid ? initial : "all");
  }

  /* ---------- Detail page ---------- */
  function renderDetail() {
    var detail = document.querySelector("[data-project-detail]");
    if (!detail) return;

    var list = projectList();
    if (!list.length) return;

    var slug = new URLSearchParams(window.location.search).get("project");
    var project = findProject(list, slug) || list[0];
    var index = list.indexOf(project);
    var next = list[(index + 1) % list.length];

    function setText(selector, value) {
      detail.querySelectorAll(selector).forEach(function (node) {
        node.textContent = value;
      });
    }

    function setHTML(selector, value) {
      var node = detail.querySelector(selector);
      if (node) node.innerHTML = value;
    }

    setText("[data-project-title]", project.title);
    setText("[data-project-crumb]", project.title);
    setText("[data-project-eyebrow]", project.concept ? "Concept project" : "Live project");
    setText("[data-project-client]", project.concept ? "None — concept" : (project.client || "Client project"));
    setText("[data-project-description]", project.summary);
    setText("[data-project-summary]", project.summary);
    setText("[data-project-category]", project.category);
    setText("[data-project-year]", project.year);
    setText("[data-project-status]", project.status);

    if (project.overview && project.overview.length) {
      setHTML("[data-project-overview]", project.overview.map(function (p) {
        return "<p>" + escapeHtml(p) + "</p>";
      }).join(""));
    }

    [["[data-project-design]", project.design], ["[data-project-development]", project.development]].forEach(function (pair) {
      var node = detail.querySelector(pair[0]);
      if (!node) return;
      var block = node.closest(".project-section");
      if (pair[1]) {
        node.textContent = pair[1];
        if (block) block.hidden = false;
      } else if (block) {
        block.hidden = true;
      }
    });

    var hero = detail.querySelector("[data-project-hero]");
    if (hero) {
      hero.src = project.image;
      hero.alt = project.title + " website preview";
    }

    var bannerText = detail.querySelector(".demo-banner p");
    if (bannerText) {
      bannerText.innerHTML = project.concept
        ? "<strong>Demo status:</strong> this is a TEENZDEV concept project, not paid client work. It shows our design and build approach."
        : "<strong>Live project:</strong> designed and built by TEENZDEV. The button below opens the published website.";
    }

    var liveNote = detail.querySelector("[data-project-live-note]");
    if (liveNote) {
      liveNote.textContent = project.liveUrl
        ? "Live website: " + project.liveUrl.replace(/^https?:\/\//, "").replace(/\/$/, "") + ". Open the live site with the button above."
        : "Live website: not available. This concept was built as a design study, so there is no public URL to visit.";
    }

    var gallery = detail.querySelector("[data-project-gallery]");
    if (gallery && project.image) {
      gallery.innerHTML =
        '<figure class="gallery__item gallery__item--wide"><img src="' + escapeHtml(project.image) +
        '" alt="' + escapeHtml(project.title) + ' homepage design" width="1200" height="900" loading="lazy" decoding="async"></figure>' +
        (project.mobile && project.mobile !== project.image
          ? '<figure class="gallery__item gallery__item--tall"><img src="' + escapeHtml(project.mobile) +
            '" alt="' + escapeHtml(project.title) + ' mobile layout" width="480" height="900" loading="lazy" decoding="async"></figure>'
          : "") +
        (PROJECTS[project.slug]
          ? (function () {
              var raw = PROJECTS[project.slug];
              var detailImg = raw.detail || ("assets/images/projects/" + project.slug + "-detail-1.svg");
              return '<figure class="gallery__item"><img src="' + escapeHtml(detailImg) +
                '" alt="' + escapeHtml(project.title) + ' website sections detail" width="1200" height="640" loading="lazy" decoding="async"></figure>';
            })()
          : "");
    }

    var techList = detail.querySelector("[data-project-tech]");
    if (techList && project.tech.length) {
      techList.innerHTML = project.tech.map(function (item) {
        return '<li class="tech-chip">' + escapeHtml(item) + "</li>";
      }).join("");
    }

    var serviceList = detail.querySelector("[data-project-services]");
    if (serviceList) {
      if (project.services.length) {
        serviceList.innerHTML = project.services.map(function (item) {
          return '<li class="tech-chip">' + escapeHtml(item) + "</li>";
        }).join("");
      } else {
        serviceList.closest("div").hidden = true;
      }
    }

    var live = detail.querySelector("[data-project-live]");
    if (!live && project.liveUrl) {
      var summary = detail.querySelector("[data-project-summary]");
      if (summary && summary.parentNode) {
        live = document.createElement("a");
        live.className = "btn btn--primary btn--sm";
        live.setAttribute("data-project-live", "");
        live.target = "_blank";
        live.rel = "noopener noreferrer";
        summary.parentNode.insertBefore(live, summary.nextSibling);
      }
    }
    if (live) {
      if (project.liveUrl) {
        live.href = project.liveUrl;
        live.textContent = "Visit live site";
        live.hidden = false;
      } else {
        live.hidden = true;
      }
    }

    var nextLink = detail.querySelector("[data-project-next]");
    if (nextLink && next) {
      nextLink.href = "project-details.html?project=" + encodeURIComponent(next.slug);
      var nextTitle = nextLink.querySelector("[data-project-next-title]");
      var nextCat = nextLink.querySelector("[data-project-next-category]");
      if (nextTitle) nextTitle.textContent = next.title;
      if (nextCat) nextCat.textContent = next.category;
    }

    document.title = project.title + " — " + project.status + " | TEENZDEV";
    var meta = document.querySelector('meta[name="description"]');
    if (meta) {
      meta.setAttribute("content", project.summary + " A TEENZDEV " + project.status.toLowerCase() + " in " + project.category + ".");
    }

    try {
      var ld = document.querySelector('script[type="application/ld+json"]');
      if (ld) {
        var data = JSON.parse(ld.textContent);
        var graph = data["@graph"] || [];
        var pageUrl = "https://teenzdev-web.vercel.app/project-details.html?project=" + encodeURIComponent(project.slug);
        graph.forEach(function (node) {
          if (node["@type"] === "CreativeWork") {
            node.name = project.title;
            node.url = pageUrl;
            node.description = project.summary + " A TEENZDEV " + project.status.toLowerCase() + " in " + project.category + ".";
            node.genre = project.category;
            node.image = "https://teenzdev-web.vercel.app/" + project.image;
            if (project.liveUrl) node.sameAs = project.liveUrl;
            else delete node.sameAs;
          }
          if (node["@type"] === "BreadcrumbList" && node.itemListElement && node.itemListElement[2]) {
            node.itemListElement[2].name = project.title;
            node.itemListElement[2].item = pageUrl;
          }
        });
        ld.textContent = JSON.stringify(data);
      }
    } catch (error) {}
  }

  function update() {
    renderHome();
    renderWork();
    renderDetail();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (!workBound) bindWorkFilters();
      update();
    });
  } else {
    if (!workBound) bindWorkFilters();
    update();
  }

  document.addEventListener("teenz:cms", update);
})();
