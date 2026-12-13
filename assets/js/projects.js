/* ==========================================================================
   TEENZDEV — Projects
   Category filtering (work page), the reusable project detail page, and the
   featured grid on the homepage.

   Content comes from the admin panel (Supabase) when it is configured and has
   published projects. Otherwise the built-in concept projects below are used,
   so the site keeps its content without a backend.
   ========================================================================== */

(function () {
  "use strict";

  var PROJECTS = {
    "kova-coffee": {
      title: "Kova Coffee Roasters",
      category: "Restaurant Websites",
      year: "2026",
      status: "Concept project",
      summary: "A warm, editorial website for a small-batch coffee roaster, built around the ritual of a slow morning.",
      overview: [
        "Kova needed a site that felt like the room it serves: quiet, warm and carefully arranged. The homepage opens on a large type-led hero, then moves into the current menu and the origin story without a single distracting element.",
        "The layout gives each section room to breathe, so the coffee menu stays readable on a phone in one hand while the brand story holds attention on a larger screen.",
      ],
      design: "An earthy palette, a generous editorial grid and one restrained accent colour carry the brand. Menu items use simple rows with clear prices, so the page never feels like a PDF.",
      development: "Built as semantic HTML and modern CSS, with a small amount of JavaScript for the menu toggle. Images are compressed and lazy-loaded, and the whole site ships as static files.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript", "GSAP"],
      services: ["Website Development", "Storytelling"],
      image: "assets/images/projects/kova-coffee.svg",
      mobile: "assets/images/projects/kova-coffee-mobile.svg",
    },
    "arcform": {
      title: "Arcform Architecture",
      category: "Business Websites",
      year: "2026",
      status: "Concept project",
      summary: "A precise, dark portfolio site for a structural design practice.",
      overview: [
        "Arcform works on complex buildings, so the site had to explain the practice without clutter. A dark canvas, thin drawing lines and a strict type scale put the work first.",
        "Project pages lead with large images and short captions. The studio information stays on one page, so a potential client can understand the practice in a single visit.",
      ],
      design: "The visual language borrows from technical drawings: hairline rules, figure labels and a steel blue accent that marks the active element.",
      development: "Static HTML with a CSS grid system and accessible navigation. The image gallery uses native lazy loading to keep the first view fast.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript"],
      services: ["Business Website Development", "Storytelling"],
      image: "assets/images/projects/arcform.svg",
      mobile: "assets/images/projects/arcform-mobile.svg",
    },
    "northline-studio": {
      title: "Northline Studio",
      category: "Portfolio Websites",
      year: "2026",
      status: "Concept project",
      summary: "An independent design practice presented with confidence and restraint.",
      overview: [
        "Northline needed a portfolio that reads like a printed catalogue. The homepage carries one large statement, then three selected projects with generous captions.",
        "Each case study keeps the same rhythm: context, approach and result. The consistency helps a visitor compare work quickly.",
      ],
      design: "High-contrast monochrome with a single lime accent. Oversized type does the work that decoration usually does.",
      development: "A static build with fluid type, a lightbox-free gallery and no third-party layout libraries. The page scores well on mobile because it only loads what is visible.",
      tech: ["HTML5", "CSS3", "GSAP", "ScrollTrigger"],
      services: ["Website Development", "Storytelling"],
      image: "assets/images/projects/northline-studio.svg",
      mobile: "assets/images/projects/northline-studio-mobile.svg",
    },
    "statiq": {
      title: "Statiq Analytics",
      category: "Landing Pages",
      year: "2026",
      status: "Concept project",
      summary: "A focused product landing page built to explain one idea in one screen.",
      overview: [
        "Statiq sells product analytics, a crowded category. The page leads with a plain promise and a single call to action, then supports it with three concrete features.",
        "Nothing competes with the sign-up button. The page is short on purpose, because a landing page has one job.",
      ],
      design: "A dark interface with a bright lime accent reserved for actions only. Type is large, spacing is even, and the product screenshot sits above the fold on desktop.",
      development: "Hand-written HTML and CSS with a small GSAP reveal. The page loads no framework and no analytics beyond what the owner adds.",
      tech: ["HTML5", "CSS3", "GSAP", "Vanilla JavaScript"],
      services: ["Landing Page Development", "Website Performance Optimization"],
      image: "assets/images/projects/statiq.svg",
      mobile: "assets/images/projects/statiq-mobile.svg",
    },
    "maison-aurel": {
      title: "Maison Aurel",
      category: "E-commerce",
      year: "2026",
      status: "Concept project",
      summary: "A calm storefront for a small collection of considered home objects.",
      overview: [
        "Maison Aurel sells a short list of objects, not a catalogue. The storefront keeps the collection on one page with honest photography and clear prices.",
        "Product pages give the material, size and care notes in a plain table, so a buyer can decide without contacting support.",
      ],
      design: "An ivory background, warm clay accent and a serif display face give the store an editorial feel. Product cards stay square and consistent.",
      development: "A static front end designed to sit on top of any commerce platform. Cart and checkout logic stay with the platform, so the site stays simple and secure.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript", "Commerce integration ready"],
      services: ["E-commerce Development", "Storytelling"],
      image: "assets/images/projects/maison-aurel.svg",
      mobile: "assets/images/projects/maison-aurel-mobile.svg",
    },
    "fieldnote": {
      title: "Fieldnote Journal",
      category: "Creative Websites",
      year: "2026",
      status: "Concept project",
      summary: "An online journal for slow travel, built around reading rather than scrolling.",
      overview: [
        "Fieldnote publishes long essays about places. The site puts the reading experience first with a measured column, quiet typography and no pop-ups.",
        "Issue pages group stories by theme, and each story carries a short note on where it was written.",
      ],
      design: "Deep green, warm paper tones and an italic serif for headlines. A dotted circle motif marks each issue without adding weight.",
      development: "Static pages generated from a simple list of stories. Reading time is estimated on the client, and images use responsive sizes.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript"],
      services: ["Website Development", "Website Redesign"],
      image: "assets/images/projects/fieldnote.svg",
      mobile: "assets/images/projects/fieldnote-mobile.svg",
    },
    "orbit-labs": {
      title: "Orbit Labs",
      category: "Business Websites",
      year: "2026",
      status: "Concept project",
      summary: "A clear company site for a small product studio with a wide range of work.",
      overview: [
        "Orbit Labs builds products for other companies. The challenge was to show range without looking scattered, so the site groups work by outcome rather than by industry.",
        "A short capabilities section sits beside the work, and a single contact page replaces a long enquiry form.",
      ],
      design: "Deep indigo surfaces with a violet accent. Diagrams explain the studio's process, and the composition stays quiet around them.",
      development: "Semantic sections, a sticky navigation and scroll-linked reveals built with GSAP. All effects stop when the visitor asks for reduced motion.",
      tech: ["HTML5", "CSS3", "GSAP", "ScrollTrigger"],
      services: ["Website Development", "Business Website Development"],
      image: "assets/images/projects/orbit-labs.svg",
      mobile: "assets/images/projects/orbit-labs-mobile.svg",
    },
    "atelier-nine": {
      title: "Atelier Nine",
      category: "E-commerce",
      year: "2026",
      status: "Concept project",
      summary: "A minimal store for a furniture and object atelier.",
      overview: [
        "Atelier Nine makes small runs of furniture. The store presents each piece with dimensions, finish options and a lead time, because those details decide the sale.",
        "The checkout path stays short: collection, product, bag. No account is required to buy.",
      ],
      design: "Stone, sand and charcoal tones with a single bronze accent. Photography is framed in generous margins.",
      development: "A static storefront front end with an accessible product gallery. The build is ready to connect to a commerce back end when the client is ready.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript"],
      services: ["E-commerce Development", "Website Performance Optimization"],
      image: "assets/images/projects/atelier-nine.svg",
      mobile: "assets/images/projects/atelier-nine-mobile.svg",
    },
    "common-ground": {
      title: "Common Ground",
      category: "Restaurant Websites",
      year: "2026",
      status: "Concept project",
      summary: "A neighbourhood restaurant site that makes booking simple.",
      overview: [
        "Common Ground serves a short seasonal menu. The site shows today's hours, the current menu and a booking button without asking the visitor to hunt.",
        "The menu is written as plain text, so it stays readable, searchable and easy to update.",
      ],
      design: "Terracotta, cream and dark brown, with a large circular plate motif. Type is friendly and slightly larger than usual for easy reading in low light.",
      development: "Lightweight static pages with a print-friendly menu and a booking link that opens the restaurant's reservation system.",
      tech: ["HTML5", "CSS3", "Vanilla JavaScript"],
      services: ["Website Development", "Website Redesign"],
      image: "assets/images/projects/common-ground.svg",
      mobile: "assets/images/projects/common-ground-mobile.svg",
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

  /* Returns the published admin projects, or the built-in concepts. */
  function projectList() {
    var data = cms();
    if (data && data.projects && data.projects.length) {
      return data.projects.map(fromRow);
    }
    return Object.keys(PROJECTS).map(function (slug) {
      var project = Object.assign({}, PROJECTS[slug], {
        slug: slug,
        categoryKey: "",
        concept: true,
        liveUrl: "",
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
          ? '<figure class="gallery__item"><img src="assets/images/projects/' + escapeHtml(project.slug) +
            '-detail-1.svg" alt="' + escapeHtml(project.title) + ' typography and colour system" width="900" height="640" loading="lazy" decoding="async"></figure>'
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
