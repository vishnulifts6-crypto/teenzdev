/* ==========================================================================
   TEENZDEV — Admin dashboard
   Supabase Auth session guard, CRUD for every section, loading/error states.
   All writes are protected by Row Level Security on the server.
   ========================================================================== */

const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const config = (window.TEENZDEV && window.TEENZDEV.supabase) || {};
const bucket = config.bucket || "media";
const configured = Boolean(config.url && config.anonKey);

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const DEFAULT_THEME = {
  bg: "#0b0c10",
  surface: "#171922",
  text: "#f5f5f7",
  muted: "#a1a1aa",
  accent: "#9b83ff",
  secondary: "#f5f5f7",
};

const CATEGORY_LABELS = {
  business: "Business",
  ecommerce: "E-commerce",
  restaurant: "Restaurant",
  landing: "Landing page",
  creative: "Creative",
  portfolio: "Portfolio",
};

const VIEW_META = {
  overview: ["Overview", "A live summary of the website content."],
  theme: ["Theme", "Colours for every public page, with a live preview."],
  projects: ["Projects", "Portfolio content, images and visibility."],
  services: ["Services", "The services shown on the homepage."],
  content: ["Content", "Homepage copy, brand text and buttons."],
  testimonials: ["Testimonials", "Real client quotes, published by you."],
  enquiries: ["Enquiries", "Messages from the contact form."],
  seo: ["SEO & social", "Default metadata, social links and contact details."],
};

const state = {
  sb: null,
  settings: { theme: {}, content: {}, seo: {}, contact: {} },
  projects: [],
  services: [],
  testimonials: [],
  enquiries: [],
  activity: [],
};

let projectImageUrl = "";
let contentImageUrl = "";
let seoFaviconUrl = "";
let seoOgUrl = "";

/* ---------- Helpers ---------- */
function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[char]));
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toast(message, type = "info") {
  const host = $("#toasts");
  if (!host) return;
  const node = document.createElement("div");
  node.className = `toast toast--${type}`;
  node.innerHTML = `<span class="toast__dot"></span><span>${escapeHtml(message)}</span>`;
  host.appendChild(node);
  setTimeout(() => {
    node.style.opacity = "0";
    node.style.transform = "translateY(6px)";
    setTimeout(() => node.remove(), 250);
  }, 4200);
}

function fieldError(id, message) {
  const wrapper = $("#" + id)?.closest(".admin-field");
  const node = $(`[data-error-for="${id}"]`);
  if (wrapper) wrapper.classList.toggle("is-invalid", Boolean(message));
  if (node) {
    node.hidden = !message;
    node.textContent = message || "";
  }
}

function clearErrors(form) {
  $$(".admin-field.is-invalid", form).forEach((node) => node.classList.remove("is-invalid"));
  $$("[data-error-for]", form).forEach((node) => {
    node.hidden = true;
    node.textContent = "";
  });
}

async function withButton(button, task) {
  if (!button) return task();
  button.disabled = true;
  button.classList.add("is-loading");
  button.setAttribute("aria-busy", "true");
  try {
    return await task();
  } catch (error) {
    toast(error && error.message ? error.message : "Something went wrong. Try again.", "error");
    return null;
  } finally {
    button.disabled = false;
    button.classList.remove("is-loading");
    button.removeAttribute("aria-busy");
  }
}

function emptyRow(message) {
  return `<p class="empty">${escapeHtml(message)}</p>`;
}

async function logActivity(action, detail) {
  if (!state.sb) return;
  try {
    await state.sb.from("activity_log").insert({ action, detail });
  } catch (error) {
    /* the log is a convenience, never block a save on it */
  }
}

function setPreviewImage(node, url, label) {
  if (!node) return;
  if (url) {
    node.innerHTML = `<img src="${escapeHtml(url)}" alt="">`;
  } else {
    node.textContent = label;
  }
}

/* ---------- Uploads ---------- */
async function uploadImage(file, folder) {
  const allowed = ["png", "jpg", "jpeg", "webp", "svg", "ico"];
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  if (!allowed.includes(ext)) throw new Error("Use a PNG, JPG, WEBP, SVG or ICO image.");
  if (file.size > 6 * 1024 * 1024) throw new Error("The image must be smaller than 6 MB.");

  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await state.sb.storage.from(bucket).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type || undefined,
    upsert: false,
  });
  if (error) throw new Error(error.message);
  const { data } = state.sb.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

function wireUpload(inputId, statusId, folder, onDone) {
  const input = $("#" + inputId);
  const status = $("#" + statusId);
  if (!input) return;
  input.addEventListener("change", async () => {
    const file = input.files && input.files[0];
    if (!file) return;
    status.className = "upload-status";
    status.textContent = "Uploading…";
    try {
      const url = await uploadImage(file, folder);
      onDone(url);
      status.className = "upload-status is-ok";
      status.textContent = "Uploaded. Remember to save.";
    } catch (error) {
      status.className = "upload-status is-error";
      status.textContent = error.message;
    } finally {
      input.value = "";
    }
  });
}

/* ---------- Auth ---------- */
function showSetup(message) {
  const banner = $("#setup-banner");
  banner.hidden = false;
  banner.innerHTML = message;
  $$("input, select, textarea, .panel button, .a-btn").forEach((node) => {
    if (node.closest(".sidebar")) return;
    node.disabled = true;
  });
  $$(".skeleton").forEach((node) => {
    node.textContent = "Connect Supabase to load this section.";
  });
}

async function boot() {
  bindNavigation();
  openFromHash();

  if (!configured) {
    showSetup(
      "<strong>Supabase is not connected yet.</strong><span>Add the project URL and anon key to <code>assets/js/config.js</code>, then run <code>supabase/schema.sql</code>. The steps are in <code>supabase/README.md</code>.</span>"
    );
    return;
  }

  let createClient;
  try {
    ({ createClient } = await import(CDN));
  } catch (error) {
    showSetup("<strong>The Supabase library did not load.</strong><span>Check the network connection, then reload.</span>");
    return;
  }

  state.sb = createClient(config.url, config.anonKey);

  const { data: sessionData } = await state.sb.auth.getSession();
  if (!sessionData.session) {
    window.location.replace("admin-login.html");
    return;
  }

  const { data: userData } = await state.sb.auth.getUser();
  const userId = userData.user && userData.user.id;
  const { data: adminRow, error: adminError } = await state.sb
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (adminError || !adminRow) {
    await state.sb.auth.signOut();
    window.location.replace("admin-login.html");
    return;
  }

  $("[data-user-email]").textContent = sessionData.session.user.email || "Signed in";

  bindTheme();
  bindProjects();
  bindServices();
  bindContent();
  bindTestimonials();
  bindEnquiries();
  bindSeo();

  $("#sign-out").addEventListener("click", async () => {
    await state.sb.auth.signOut();
    window.location.replace("admin-login.html");
  });

  $("#refresh-all").addEventListener("click", (event) => {
    withButton(event.currentTarget, async () => {
      await loadAll();
      toast("Content reloaded.", "success");
    });
  });

  await loadAll();
  openFromHash();
}

/* ---------- Load ---------- */
async function loadAll() {
  const errorBox = $("#load-error");
  errorBox.hidden = true;

  const results = await Promise.all([
    state.sb.from("site_settings").select("*").eq("id", 1).maybeSingle(),
    state.sb.from("projects").select("*").order("sort_order"),
    state.sb.from("services").select("*").order("sort_order"),
    state.sb.from("testimonials").select("*").order("sort_order"),
    state.sb.from("enquiries").select("*").order("created_at", { ascending: false }),
    state.sb.from("activity_log").select("*").order("created_at", { ascending: false }).limit(12),
  ]);

  const firstError = results.find((result) => result.error);
  if (firstError) {
    errorBox.hidden = false;
    errorBox.textContent = `Could not load the data: ${firstError.error.message}`;
    return;
  }

  let settings = results[0].data;
  if (!settings) {
    const { data, error } = await state.sb
      .from("site_settings")
      .insert({ id: 1 })
      .select()
      .maybeSingle();
    if (error) {
      errorBox.hidden = false;
      errorBox.textContent = `Could not create the settings row: ${error.message}`;
      return;
    }
    settings = data;
  }

  state.settings = {
    theme: settings.theme || {},
    content: settings.content || {},
    seo: settings.seo || {},
    contact: settings.contact || {},
  };
  state.projects = results[1].data || [];
  state.services = results[2].data || [];
  state.testimonials = results[3].data || [];
  state.enquiries = results[4].data || [];
  state.activity = results[5].data || [];

  fillThemeForm(state.settings.theme);
  fillContentForm();
  fillSeoForm();
  renderOverview();
  renderProjects();
  renderServices();
  renderTestimonials();
  renderEnquiries();
  renderBadges();
}

/* ---------- Navigation ---------- */
function setView(name) {
  if (!VIEW_META[name]) name = "overview";
  $$("[data-panel]").forEach((panel) => {
    panel.hidden = panel.getAttribute("data-panel") !== name;
  });
  $$("[data-view]").forEach((button) => {
    const active = button.getAttribute("data-view") === name;
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  $("#view-title").textContent = VIEW_META[name][0];
  $("#view-sub").textContent = VIEW_META[name][1];
  if (window.location.hash !== "#" + name) {
    history.replaceState(null, "", "#" + name);
  }
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
}

function openFromHash() {
  const name = window.location.hash.replace("#", "");
  setView(VIEW_META[name] ? name : "overview");
}

function bindNavigation() {
  $$("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setView(button.getAttribute("data-view")));
  });
  $$("[data-go]").forEach((button) => {
    button.addEventListener("click", () => setView(button.getAttribute("data-go")));
  });
  window.addEventListener("hashchange", openFromHash);
}

function renderBadges() {
  const counts = {
    projects: state.projects.length,
    services: state.services.length,
    testimonials: state.testimonials.length,
    enquiries: state.enquiries.filter((row) => row.status === "pending").length,
  };
  $$("[data-badge]").forEach((node) => {
    const key = node.getAttribute("data-badge");
    const value = counts[key] || 0;
    node.textContent = String(value);
    node.hidden = key === "enquiries" ? value === 0 : false;
  });
}

/* ==========================================================================
   Overview
   ========================================================================== */
function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleString("en-GB", {
    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

function renderOverview() {
  const published = state.projects.filter((row) => row.status === "published").length;
  const publishedServices = state.services.filter((row) => row.status === "published").length;
  const pending = state.enquiries.filter((row) => row.status === "pending").length;
  const publishedQuotes = state.testimonials.filter((row) => row.status === "published").length;

  $('[data-stat="projects"]').textContent = String(state.projects.length);
  $('[data-stat-foot="projects"]').textContent = `${published} published · ${state.projects.length - published} draft`;
  $('[data-stat="services"]').textContent = String(state.services.length);
  $('[data-stat-foot="services"]').textContent = `${publishedServices} published`;
  $('[data-stat="enquiries"]').textContent = String(state.enquiries.length);
  $('[data-stat-foot="enquiries"]').textContent = `${pending} pending`;
  $('[data-stat="testimonials"]').textContent = String(state.testimonials.length);
  $('[data-stat-foot="testimonials"]').textContent = `${publishedQuotes} published`;

  const activity = $("#activity-list");
  activity.innerHTML = state.activity.length
    ? state.activity.map((row) => `
        <div class="row">
          <div>
            <p class="row__title">${escapeHtml(row.action)}</p>
            ${row.detail ? `<p class="row__meta">${escapeHtml(row.detail)}</p>` : ""}
          </div>
          <p class="row__meta">${escapeHtml(formatDate(row.created_at))}</p>
        </div>`).join("")
    : emptyRow("No changes yet. Activity appears here after you save something.");

  const recent = $("#recent-enquiries");
  recent.innerHTML = state.enquiries.length
    ? state.enquiries.slice(0, 5).map((row) => `
        <div class="row">
          <div>
            <p class="row__title">${escapeHtml(row.name)} <span class="pill pill--${escapeHtml(row.status)}">${escapeHtml(row.status)}</span></p>
            <p class="row__meta">${escapeHtml(row.email)} · ${escapeHtml(row.project_type || "Project")}</p>
          </div>
          <p class="row__meta">${escapeHtml(formatDate(row.created_at))}</p>
        </div>`).join("")
    : emptyRow("No enquiries yet.");
}

/* ==========================================================================
   Theme
   ========================================================================== */
function normalizeHex(value) {
  let clean = String(value || "").trim().toLowerCase();
  if (!clean.startsWith("#")) clean = "#" + clean;
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    clean = "#" + clean.slice(1).split("").map((char) => char + char).join("");
  }
  return /^#[0-9a-f]{6}$/.test(clean) ? clean : null;
}

function currentThemeValues() {
  return {
    bg: $("#theme-bg").value,
    surface: $("#theme-surface").value,
    text: $("#theme-text").value,
    muted: $("#theme-muted").value,
    accent: $("#theme-accent").value,
    secondary: $("#theme-secondary").value,
  };
}

function updatePreview(theme) {
  const preview = $("#theme-preview");
  preview.style.setProperty("--pv-bg", theme.bg);
  preview.style.setProperty("--pv-surface", theme.surface);
  preview.style.setProperty("--pv-text", theme.text);
  preview.style.setProperty("--pv-muted", theme.muted);
  preview.style.setProperty("--pv-accent", theme.accent);
  preview.style.setProperty("--pv-secondary", theme.secondary);
}

function fillThemeForm(theme) {
  const values = Object.assign({}, DEFAULT_THEME, theme || {});
  Object.keys(DEFAULT_THEME).forEach((key) => {
    const color = $("#theme-" + key);
    const hex = $(`[data-theme-hex="${key}"]`);
    const value = normalizeHex(values[key]) || DEFAULT_THEME[key];
    if (color) color.value = value;
    if (hex) hex.value = value;
  });
  updatePreview(currentThemeValues());
}

function bindTheme() {
  $$("[data-theme-key]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.getAttribute("data-theme-key");
      const hex = $(`[data-theme-hex="${key}"]`);
      if (hex) hex.value = input.value;
      updatePreview(currentThemeValues());
    });
  });

  $$("[data-theme-hex]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.getAttribute("data-theme-hex");
      const value = normalizeHex(input.value);
      if (value) {
        $("#theme-" + key).value = value;
        updatePreview(currentThemeValues());
      }
    });
    input.addEventListener("blur", () => {
      const value = normalizeHex(input.value);
      input.value = value || $("#theme-" + input.getAttribute("data-theme-hex")).value;
    });
  });

  $("#theme-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const theme = currentThemeValues();
    withButton($("#theme-save"), async () => {
      const { error } = await state.sb.from("site_settings").update({ theme }).eq("id", 1);
      if (error) throw new Error(error.message);
      state.settings.theme = theme;
      await logActivity("Theme updated", "Colours saved for the live site.");
      toast("Theme saved. The public site now uses these colours.", "success");
    });
  });

  $("#theme-reset").addEventListener("click", () => {
    withButton($("#theme-reset"), async () => {
      fillThemeForm(DEFAULT_THEME);
      const { error } = await state.sb.from("site_settings").update({ theme: DEFAULT_THEME }).eq("id", 1);
      if (error) throw new Error(error.message);
      state.settings.theme = Object.assign({}, DEFAULT_THEME);
      await logActivity("Theme reset", "Back to the default palette.");
      toast("Theme reset to the original palette.", "success");
    });
  });
}

/* ==========================================================================
   Projects
   ========================================================================== */
function renderProjects() {
  const list = $("#projects-list");
  $("#projects-count").textContent = `${state.projects.length} total · ${state.projects.filter((row) => row.status === "published").length} published`;

  list.innerHTML = state.projects.length
    ? state.projects.map((row) => `
        <div class="row" data-project-row="${row.id}">
          <div style="display:flex;gap:12px;align-items:center;min-width:0;">
            ${row.image_url ? `<img class="row__thumb" src="${escapeHtml(row.image_url)}" alt="">` : ""}
            <div style="min-width:0;">
              <p class="row__title">
                ${escapeHtml(row.title)}
                <span class="pill pill--${row.status === "published" ? "live" : "draft"}">${escapeHtml(row.status)}</span>
              </p>
              <p class="row__meta">${escapeHtml(row.category_label || row.category)}${row.year ? " · " + escapeHtml(row.year) : ""}</p>
            </div>
          </div>
          <div class="row__actions">
            <a class="a-btn a-btn--ghost a-btn--sm" href="project-details.html?project=${encodeURIComponent(row.slug)}" target="_blank" rel="noopener">View</a>
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-project-edit="${row.id}">Edit</button>
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-project-toggle="${row.id}">${row.status === "published" ? "Unpublish" : "Publish"}</button>
            <button class="a-btn a-btn--danger a-btn--sm" type="button" data-project-delete="${row.id}">Delete</button>
          </div>
        </div>`).join("")
    : emptyRow("No projects yet. Add the first one above.");

  $$("[data-project-edit]").forEach((button) => {
    button.addEventListener("click", () => editProject(button.getAttribute("data-project-edit")));
  });

  $$("[data-project-toggle]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.projects.find((item) => item.id === button.getAttribute("data-project-toggle"));
      if (!row) return;
      const next = row.status === "published" ? "draft" : "published";
      const { error } = await state.sb.from("projects").update({ status: next }).eq("id", row.id);
      if (error) throw new Error(error.message);
      row.status = next;
      renderProjects();
      renderOverview();
      renderBadges();
      await logActivity(next === "published" ? "Project published" : "Project unpublished", row.title);
      toast(`"${row.title}" is now ${next}.`, "success");
    }));
  });

  $$("[data-project-delete]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.projects.find((item) => item.id === button.getAttribute("data-project-delete"));
      if (!row) return;
      if (!window.confirm(`Delete "${row.title}"? This cannot be undone.`)) return;
      const { error } = await state.sb.from("projects").delete().eq("id", row.id);
      if (error) throw new Error(error.message);
      state.projects = state.projects.filter((item) => item.id !== row.id);
      renderProjects();
      renderOverview();
      renderBadges();
      await logActivity("Project deleted", row.title);
      toast("Project deleted.", "success");
    }));
  });
}

function resetProjectForm() {
  $("#project-form").reset();
  $("#pj-id").value = "";
  $("#pj-year").value = String(new Date().getFullYear());
  $("#pj-category").value = "business";
  $("#pj-category-label").value = "";
  $("#pj-status").value = "draft";
  $("#pj-sort").value = "0";
  $("#pj-featured").checked = false;
  projectImageUrl = "";
  setPreviewImage($("#pj-image-preview"), "", "No image");
  $("#pj-image-url").value = "";
  $("#pj-upload-status").textContent = "";
  $("#pj-upload-status").className = "upload-status";
  $("#project-form-title").textContent = "Add a project";
  $("#project-save").textContent = "Save project";
  $("#project-cancel").hidden = true;
  clearErrors($("#project-form"));
}

function editProject(id) {
  const row = state.projects.find((item) => item.id === id);
  if (!row) return;
  $("#pj-id").value = row.id;
  $("#pj-title").value = row.title || "";
  $("#pj-slug").value = row.slug || "";
  $("#pj-category").value = row.category || "business";
  $("#pj-category-label").value = row.category_label || "";
  $("#pj-year").value = row.year || "";
  $("#pj-summary").value = row.summary || "";
  $("#pj-description").value = row.description || "";
  $("#pj-live-url").value = row.live_url || "";
  $("#pj-tags").value = (row.tags || []).join(", ");
  $("#pj-status").value = row.status || "draft";
  $("#pj-sort").value = String(row.sort_order || 0);
  $("#pj-featured").checked = Boolean(row.featured);
  $("#pj-image-url").value = row.image_url || "";
  projectImageUrl = row.image_url || "";
  setPreviewImage($("#pj-image-preview"), projectImageUrl, "No image");
  $("#pj-upload-status").textContent = "";
  $("#project-form-title").textContent = "Edit project";
  $("#project-save").textContent = "Update project";
  $("#project-cancel").hidden = false;
  clearErrors($("#project-form"));
  $("#project-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindProjects() {
  wireUpload("pj-image-file", "pj-upload-status", "projects", (url) => {
    projectImageUrl = url;
    $("#pj-image-url").value = url;
    setPreviewImage($("#pj-image-preview"), url, "No image");
  });

  $("#pj-image-url").addEventListener("input", () => {
    projectImageUrl = normalizeUrl($("#pj-image-url").value);
    setPreviewImage($("#pj-image-preview"), projectImageUrl, "No image");
  });

  $("#pj-title").addEventListener("input", () => {
    const slug = $("#pj-slug");
    if (!slug.dataset.touched) slug.value = slugify($("#pj-title").value);
  });
  $("#pj-slug").addEventListener("input", () => {
    $("#pj-slug").dataset.touched = "yes";
  });

  $("#project-new").addEventListener("click", () => {
    resetProjectForm();
    $("#pj-title").focus();
  });
  $("#project-cancel").addEventListener("click", resetProjectForm);

  $("#project-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors($("#project-form"));

    const title = $("#pj-title").value.trim();
    const slug = slugify($("#pj-slug").value || title);
    if (title.length < 2) {
      fieldError("pj-title", "Enter a project title.");
      $("#pj-title").focus();
      return;
    }
    if (!slug) {
      fieldError("pj-slug", "Enter a slug, for example kova-coffee.");
      $("#pj-slug").focus();
      return;
    }
    $("#pj-slug").value = slug;

    const payload = {
      slug,
      title,
      category: $("#pj-category").value,
      category_label: $("#pj-category-label").value.trim() || CATEGORY_LABELS[$("#pj-category").value],
      year: $("#pj-year").value.trim(),
      summary: $("#pj-summary").value.trim(),
      description: $("#pj-description").value.trim(),
      image_url: normalizeUrl($("#pj-image-url").value),
      live_url: normalizeUrl($("#pj-live-url").value),
      tags: $("#pj-tags").value.split(",").map((tag) => tag.trim()).filter(Boolean),
      featured: $("#pj-featured").checked,
      status: $("#pj-status").value,
      sort_order: Number($("#pj-sort").value || 0),
    };

    const id = $("#pj-id").value;
    withButton($("#project-save"), async () => {
      const query = id
        ? state.sb.from("projects").update(payload).eq("id", id).select().maybeSingle()
        : state.sb.from("projects").insert(payload).select().maybeSingle();
      const { data, error } = await query;
      if (error) {
        if (/duplicate key/i.test(error.message)) {
          fieldError("pj-slug", "This slug is already used by another project.");
        } else {
          throw new Error(error.message);
        }
        return;
      }

      if (id) {
        const index = state.projects.findIndex((row) => row.id === id);
        if (index > -1) state.projects[index] = data;
      } else if (data) {
        state.projects.push(data);
      }

      state.projects.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      resetProjectForm();
      renderProjects();
      renderOverview();
      renderBadges();
      await logActivity(id ? "Project updated" : "Project added", `${title} (${payload.status})`);
      toast(id ? "Project updated." : "Project added.", "success");
    });
  });
}

function normalizeUrl(value) {
  const clean = String(value || "").trim();
  if (!clean) return "";
  if (/^(https?:)?\/\//i.test(clean) || clean.startsWith("assets/") || clean.startsWith("/") || clean.startsWith("data:")) {
    return clean;
  }
  return "https://" + clean;
}

/* ==========================================================================
   Services
   ========================================================================== */
function renderServices() {
  const list = $("#services-list");
  $("#services-count").textContent = `${state.services.length} total · ${state.services.filter((row) => row.status === "published").length} published`;

  list.innerHTML = state.services.length
    ? state.services.map((row) => `
        <div class="row">
          <div>
            <p class="row__title">
              ${escapeHtml(row.title)}
              <span class="pill pill--${row.status === "published" ? "live" : "draft"}">${escapeHtml(row.status)}</span>
            </p>
            <p class="row__meta">#${escapeHtml(row.slug)} · icon: ${escapeHtml(row.icon)}</p>
          </div>
          <div class="row__actions">
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-service-edit="${row.id}">Edit</button>
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-service-toggle="${row.id}">${row.status === "published" ? "Unpublish" : "Publish"}</button>
            <button class="a-btn a-btn--danger a-btn--sm" type="button" data-service-delete="${row.id}">Delete</button>
          </div>
        </div>`).join("")
    : emptyRow("No services yet. Add the first one above.");

  $$("[data-service-edit]").forEach((button) => {
    button.addEventListener("click", () => editService(button.getAttribute("data-service-edit")));
  });

  $$("[data-service-toggle]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.services.find((item) => item.id === button.getAttribute("data-service-toggle"));
      if (!row) return;
      const next = row.status === "published" ? "draft" : "published";
      const { error } = await state.sb.from("services").update({ status: next }).eq("id", row.id);
      if (error) throw new Error(error.message);
      row.status = next;
      renderServices();
      renderBadges();
      await logActivity(next === "published" ? "Service published" : "Service unpublished", row.title);
      toast(`"${row.title}" is now ${next}.`, "success");
    }));
  });

  $$("[data-service-delete]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.services.find((item) => item.id === button.getAttribute("data-service-delete"));
      if (!row) return;
      if (!window.confirm(`Delete the service "${row.title}"?`)) return;
      const { error } = await state.sb.from("services").delete().eq("id", row.id);
      if (error) throw new Error(error.message);
      state.services = state.services.filter((item) => item.id !== row.id);
      renderServices();
      renderOverview();
      renderBadges();
      await logActivity("Service deleted", row.title);
      toast("Service deleted.", "success");
    }));
  });
}

function resetServiceForm() {
  $("#service-form").reset();
  $("#sv-id").value = "";
  $("#sv-status").value = "draft";
  $("#sv-icon").value = "code";
  $("#sv-sort").value = "0";
  $("#service-form-title").textContent = "Add a service";
  $("#service-save").textContent = "Save service";
  $("#service-cancel").hidden = true;
  clearErrors($("#service-form"));
}

function editService(id) {
  const row = state.services.find((item) => item.id === id);
  if (!row) return;
  $("#sv-id").value = row.id;
  $("#sv-title").value = row.title || "";
  $("#sv-slug").value = row.slug || "";
  $("#sv-description").value = row.description || "";
  $("#sv-icon").value = row.icon || "code";
  $("#sv-status").value = row.status || "draft";
  $("#sv-sort").value = String(row.sort_order || 0);
  $("#service-form-title").textContent = "Edit service";
  $("#service-save").textContent = "Update service";
  $("#service-cancel").hidden = false;
  clearErrors($("#service-form"));
  $("#service-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindServices() {
  $("#sv-title").addEventListener("input", () => {
    const slug = $("#sv-slug");
    if (!slug.dataset.touched) slug.value = slugify($("#sv-title").value);
  });
  $("#sv-slug").addEventListener("input", () => {
    $("#sv-slug").dataset.touched = "yes";
  });
  $("#service-new").addEventListener("click", () => {
    resetServiceForm();
    $("#sv-title").focus();
  });
  $("#service-cancel").addEventListener("click", resetServiceForm);

  $("#service-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors($("#service-form"));

    const title = $("#sv-title").value.trim();
    const slug = slugify($("#sv-slug").value || title);
    if (title.length < 2) {
      fieldError("sv-title", "Enter a service name.");
      $("#sv-title").focus();
      return;
    }
    if (!slug) {
      fieldError("sv-slug", "Enter a slug, for example web-design.");
      $("#sv-slug").focus();
      return;
    }
    $("#sv-slug").value = slug;

    const payload = {
      title,
      slug,
      description: $("#sv-description").value.trim(),
      icon: $("#sv-icon").value,
      status: $("#sv-status").value,
      sort_order: Number($("#sv-sort").value || 0),
    };
    const id = $("#sv-id").value;

    withButton($("#service-save"), async () => {
      const query = id
        ? state.sb.from("services").update(payload).eq("id", id).select().maybeSingle()
        : state.sb.from("services").insert(payload).select().maybeSingle();
      const { data, error } = await query;
      if (error) {
        if (/duplicate key/i.test(error.message)) {
          fieldError("sv-slug", "This slug is already used by another service.");
        } else {
          throw new Error(error.message);
        }
        return;
      }

      if (id) {
        const index = state.services.findIndex((row) => row.id === id);
        if (index > -1) state.services[index] = data;
      } else if (data) {
        state.services.push(data);
      }

      state.services.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      resetServiceForm();
      renderServices();
      renderOverview();
      renderBadges();
      await logActivity(id ? "Service updated" : "Service added", `${title} (${payload.status})`);
      toast(id ? "Service updated." : "Service added.", "success");
    });
  });
}

/* ==========================================================================
   Content
   ========================================================================== */
function fillContentForm() {
  const content = state.settings.content || {};
  $("#ct-hero-headline").value = content.hero_headline || "";
  $("#ct-hero-description").value = content.hero_description || "";
  $("#ct-tagline").value = content.tagline || "";
  $("#ct-about-heading").value = content.about_heading || "";
  $("#ct-about-text").value = content.about_text || "";
  $("#ct-cta-primary-label").value = content.cta_primary_label || "";
  $("#ct-cta-primary-url").value = content.cta_primary_url || "";
  $("#ct-cta-secondary-label").value = content.cta_secondary_label || "";
  $("#ct-cta-secondary-url").value = content.cta_secondary_url || "";
  $("#ct-hero-image-url").value = content.hero_image_url || "";
  contentImageUrl = content.hero_image_url || "";
  setPreviewImage($("#ct-image-preview"), contentImageUrl, "No image");
}

function bindContent() {
  wireUpload("ct-hero-file", "ct-upload-status", "site", (url) => {
    contentImageUrl = url;
    $("#ct-hero-image-url").value = url;
    setPreviewImage($("#ct-image-preview"), url, "No image");
  });

  $("#ct-hero-image-url").addEventListener("input", () => {
    contentImageUrl = normalizeUrl($("#ct-hero-image-url").value);
    setPreviewImage($("#ct-image-preview"), contentImageUrl, "No image");
  });

  $("#content-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const content = {
      hero_headline: $("#ct-hero-headline").value.trim(),
      hero_description: $("#ct-hero-description").value.trim(),
      tagline: $("#ct-tagline").value.trim(),
      about_heading: $("#ct-about-heading").value.trim(),
      about_text: $("#ct-about-text").value.trim(),
      cta_primary_label: $("#ct-cta-primary-label").value.trim(),
      cta_primary_url: $("#ct-cta-primary-url").value.trim(),
      cta_secondary_label: $("#ct-cta-secondary-label").value.trim(),
      cta_secondary_url: $("#ct-cta-secondary-url").value.trim(),
      hero_image_url: normalizeUrl($("#ct-hero-image-url").value),
    };

    withButton($("#content-save"), async () => {
      const { error } = await state.sb.from("site_settings").update({ content }).eq("id", 1);
      if (error) throw new Error(error.message);
      state.settings.content = content;
      await logActivity("Homepage content updated", "Headline, about section and buttons.");
      toast("Content saved on the live site.", "success");
    });
  });
}

/* ==========================================================================
   Testimonials
   ========================================================================== */
function renderTestimonials() {
  const list = $("#testimonials-list");
  $("#testimonials-count").textContent = `${state.testimonials.length} total · ${state.testimonials.filter((row) => row.status === "published").length} published`;

  list.innerHTML = state.testimonials.length
    ? state.testimonials.map((row) => `
        <div class="row">
          <div>
            <p class="row__title">
              ${escapeHtml(row.client_name)}
              <span class="pill pill--${row.status === "published" ? "live" : "draft"}">${escapeHtml(row.status)}</span>
            </p>
            <p class="row__meta">${escapeHtml(row.role || "Client")} · “${escapeHtml(String(row.quote).slice(0, 90))}${String(row.quote).length > 90 ? "…" : ""}”</p>
          </div>
          <div class="row__actions">
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-testimonial-edit="${row.id}">Edit</button>
            <button class="a-btn a-btn--ghost a-btn--sm" type="button" data-testimonial-toggle="${row.id}">${row.status === "published" ? "Unpublish" : "Publish"}</button>
            <button class="a-btn a-btn--danger a-btn--sm" type="button" data-testimonial-delete="${row.id}">Delete</button>
          </div>
        </div>`).join("")
    : emptyRow("No testimonials yet. Add one after a client gives permission.");

  $$("[data-testimonial-edit]").forEach((button) => {
    button.addEventListener("click", () => editTestimonial(button.getAttribute("data-testimonial-edit")));
  });

  $$("[data-testimonial-toggle]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.testimonials.find((item) => item.id === button.getAttribute("data-testimonial-toggle"));
      if (!row) return;
      const next = row.status === "published" ? "draft" : "published";
      const { error } = await state.sb.from("testimonials").update({ status: next }).eq("id", row.id);
      if (error) throw new Error(error.message);
      row.status = next;
      renderTestimonials();
      renderOverview();
      renderBadges();
      await logActivity(next === "published" ? "Testimonial published" : "Testimonial unpublished", row.client_name);
      toast(`Testimonial is now ${next}.`, "success");
    }));
  });

  $$("[data-testimonial-delete]").forEach((button) => {
    button.addEventListener("click", () => withButton(button, async () => {
      const row = state.testimonials.find((item) => item.id === button.getAttribute("data-testimonial-delete"));
      if (!row) return;
      if (!window.confirm(`Delete the testimonial from ${row.client_name}?`)) return;
      const { error } = await state.sb.from("testimonials").delete().eq("id", row.id);
      if (error) throw new Error(error.message);
      state.testimonials = state.testimonials.filter((item) => item.id !== row.id);
      renderTestimonials();
      renderOverview();
      renderBadges();
      await logActivity("Testimonial deleted", row.client_name);
      toast("Testimonial deleted.", "success");
    }));
  });
}

function resetTestimonialForm() {
  $("#testimonial-form").reset();
  $("#tm-id").value = "";
  $("#tm-status").value = "draft";
  $("#tm-sort").value = "0";
  $("#testimonial-form-title").textContent = "Add a testimonial";
  $("#testimonial-save").textContent = "Save testimonial";
  $("#testimonial-cancel").hidden = true;
  clearErrors($("#testimonial-form"));
}

function editTestimonial(id) {
  const row = state.testimonials.find((item) => item.id === id);
  if (!row) return;
  $("#tm-id").value = row.id;
  $("#tm-name").value = row.client_name || "";
  $("#tm-role").value = row.role || "";
  $("#tm-quote").value = row.quote || "";
  $("#tm-status").value = row.status || "draft";
  $("#tm-sort").value = String(row.sort_order || 0);
  $("#testimonial-form-title").textContent = "Edit testimonial";
  $("#testimonial-save").textContent = "Update testimonial";
  $("#testimonial-cancel").hidden = false;
  clearErrors($("#testimonial-form"));
  $("#testimonial-form").scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindTestimonials() {
  $("#testimonial-new").addEventListener("click", () => {
    resetTestimonialForm();
    $("#tm-name").focus();
  });
  $("#testimonial-cancel").addEventListener("click", resetTestimonialForm);

  $("#testimonial-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors($("#testimonial-form"));

    const name = $("#tm-name").value.trim();
    const quote = $("#tm-quote").value.trim();
    if (name.length < 2) {
      fieldError("tm-name", "Enter the client name.");
      $("#tm-name").focus();
      return;
    }
    if (quote.length < 10) {
      fieldError("tm-quote", "Enter the quote (at least 10 characters).");
      $("#tm-quote").focus();
      return;
    }

    const payload = {
      client_name: name,
      role: $("#tm-role").value.trim(),
      quote,
      status: $("#tm-status").value,
      sort_order: Number($("#tm-sort").value || 0),
    };
    const id = $("#tm-id").value;

    withButton($("#testimonial-save"), async () => {
      const query = id
        ? state.sb.from("testimonials").update(payload).eq("id", id).select().maybeSingle()
        : state.sb.from("testimonials").insert(payload).select().maybeSingle();
      const { data, error } = await query;
      if (error) throw new Error(error.message);

      if (id) {
        const index = state.testimonials.findIndex((row) => row.id === id);
        if (index > -1) state.testimonials[index] = data;
      } else if (data) {
        state.testimonials.push(data);
      }

      state.testimonials.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      resetTestimonialForm();
      renderTestimonials();
      renderOverview();
      renderBadges();
      await logActivity(id ? "Testimonial updated" : "Testimonial added", name);
      toast(id ? "Testimonial updated." : "Testimonial added.", "success");
    });
  });
}

/* ==========================================================================
   Enquiries
   ========================================================================== */
function renderEnquiries() {
  const filter = $("#enquiry-filter").value;
  const rows = state.enquiries.filter((row) => filter === "all" || row.status === filter);
  const pending = state.enquiries.filter((row) => row.status === "pending").length;

  $("#enquiries-count").textContent =
    `${state.enquiries.length} total · ${pending} pending` + (filter === "all" ? "" : ` · filter: ${filter}`);

  const list = $("#enquiries-list");
  list.innerHTML = rows.length
    ? rows.map((row) => `
        <details class="enquiry">
          <summary class="enquiry__head">
            <span class="enquiry__summary">
              <span class="enquiry__name">${escapeHtml(row.name)} <span class="pill pill--${escapeHtml(row.status)}">${escapeHtml(row.status)}</span></span>
              <span class="enquiry__meta">${escapeHtml(row.email)} · ${escapeHtml(row.project_type || "Project")} · ${escapeHtml(formatDate(row.created_at))}</span>
            </span>
            <span class="row__actions">
              <button class="a-btn a-btn--danger a-btn--sm" type="button" data-enquiry-delete="${row.id}">Delete</button>
            </span>
          </summary>
          <div class="enquiry__body">
            <p class="enquiry__meta">Budget: ${escapeHtml(row.budget || "Not given")}${row.business ? " · Business: " + escapeHtml(row.business) : ""}</p>
            <p class="enquiry__message">${escapeHtml(row.message)}</p>
            <div class="enquiry__actions">
              <a class="a-btn a-btn--primary a-btn--sm" href="mailto:${escapeHtml(row.email)}?subject=${encodeURIComponent("Re: your TEENZDEV enquiry")}">Reply by email</a>
              <label class="hint" for="status-${row.id}">Status</label>
              <select id="status-${row.id}" data-enquiry-status="${row.id}">
                ${["pending", "contacted", "completed"].map((value) =>
                  `<option value="${value}"${value === row.status ? " selected" : ""}>${value}</option>`).join("")}
              </select>
            </div>
          </div>
        </details>`).join("")
    : emptyRow(filter === "all" ? "No enquiries yet. New contact form messages appear here." : "No enquiries with this status.");

  $$("[data-enquiry-status]").forEach((select) => {
    select.addEventListener("change", async () => {
      const id = select.getAttribute("data-enquiry-status");
      const row = state.enquiries.find((item) => item.id === id);
      if (!row) return;
      select.disabled = true;
      const { error } = await state.sb.from("enquiries").update({ status: select.value }).eq("id", id);
      select.disabled = false;
      if (error) {
        toast(error.message, "error");
        select.value = row.status;
        return;
      }
      row.status = select.value;
      renderEnquiries();
      renderOverview();
      renderBadges();
      await logActivity("Enquiry updated", `${row.name} marked ${row.status}`);
      toast(`Enquiry marked ${row.status}.`, "success");
    });
  });

  $$("[data-enquiry-delete]").forEach((button) => {
    button.addEventListener("click", async (event) => {
      event.preventDefault();
      const id = button.getAttribute("data-enquiry-delete");
      const row = state.enquiries.find((item) => item.id === id);
      if (!row) return;
      if (!window.confirm(`Delete the enquiry from ${row.name}?`)) return;
      button.disabled = true;
      const { error } = await state.sb.from("enquiries").delete().eq("id", id);
      if (error) {
        button.disabled = false;
        toast(error.message, "error");
        return;
      }
      state.enquiries = state.enquiries.filter((item) => item.id !== id);
      renderEnquiries();
      renderOverview();
      renderBadges();
      await logActivity("Enquiry deleted", row.name);
      toast("Enquiry deleted.", "success");
    });
  });
}

function bindEnquiries() {
  $("#enquiry-filter").addEventListener("change", renderEnquiries);
}

/* ==========================================================================
   SEO and social
   ========================================================================== */
function fillSeoForm() {
  const seo = state.settings.seo || {};
  const contact = state.settings.contact || {};
  $("#seo-title").value = seo.default_title || "";
  $("#seo-description").value = seo.default_description || "";
  $("#seo-favicon-url").value = seo.favicon_url || "";
  $("#seo-og-url").value = seo.og_image_url || "";
  $("#seo-email").value = contact.email || "";
  $("#seo-whatsapp").value = contact.whatsapp || "";
  $("#seo-instagram").value = contact.instagram || "";
  seoFaviconUrl = seo.favicon_url || "";
  seoOgUrl = seo.og_image_url || "";
  setPreviewImage($("#seo-favicon-preview"), seoFaviconUrl, "No icon");
  setPreviewImage($("#seo-og-preview"), seoOgUrl, "No image");
  updateSeoCounts();
}

function updateSeoCounts() {
  $("#seo-title-count").textContent = `${$("#seo-title").value.length} / 70`;
  $("#seo-description-count").textContent = `${$("#seo-description").value.length} / 180`;
}

function bindSeo() {
  $("#seo-title").addEventListener("input", updateSeoCounts);
  $("#seo-description").addEventListener("input", updateSeoCounts);

  wireUpload("seo-favicon-file", "seo-favicon-status", "site", (url) => {
    seoFaviconUrl = url;
    $("#seo-favicon-url").value = url;
    setPreviewImage($("#seo-favicon-preview"), url, "No icon");
  });
  wireUpload("seo-og-file", "seo-og-status", "site", (url) => {
    seoOgUrl = url;
    $("#seo-og-url").value = url;
    setPreviewImage($("#seo-og-preview"), url, "No image");
  });

  $("#seo-favicon-url").addEventListener("input", () => {
    seoFaviconUrl = normalizeUrl($("#seo-favicon-url").value);
    setPreviewImage($("#seo-favicon-preview"), seoFaviconUrl, "No icon");
  });
  $("#seo-og-url").addEventListener("input", () => {
    seoOgUrl = normalizeUrl($("#seo-og-url").value);
    setPreviewImage($("#seo-og-preview"), seoOgUrl, "No image");
  });

  $("#seo-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearErrors($("#seo-form"));

    const email = $("#seo-email").value.trim();
    const instagram = $("#seo-instagram").value.trim();

    if (email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
      fieldError("seo-email", "Enter a valid email address.");
      $("#seo-email").focus();
      return;
    }
    if (instagram && !/^https?:\/\//i.test(instagram)) {
      fieldError("seo-instagram", "Start the URL with https://.");
      $("#seo-instagram").focus();
      return;
    }

    const seo = {
      default_title: $("#seo-title").value.trim(),
      default_description: $("#seo-description").value.trim(),
      favicon_url: normalizeUrl($("#seo-favicon-url").value),
      og_image_url: normalizeUrl($("#seo-og-url").value),
    };
    const contact = {
      email,
      whatsapp: $("#seo-whatsapp").value.replace(/[^\d]/g, ""),
      instagram,
    };

    withButton($("#seo-save"), async () => {
      const { error } = await state.sb.from("site_settings").update({ seo, contact }).eq("id", 1);
      if (error) throw new Error(error.message);
      state.settings.seo = seo;
      state.settings.contact = contact;
      await logActivity("SEO and contact details updated", contact.email);
      toast("Settings saved on the live site.", "success");
    });
  });
}

/* ---------- Start ---------- */
boot();
