/* ==========================================================================
   TEENZDEV — Admin sign in
   Real authentication through Supabase Auth. No frontend password check.
   ========================================================================== */

const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const config = (window.TEENZDEV && window.TEENZDEV.supabase) || {};
const configured = Boolean(config.url && config.anonKey);

const form = document.getElementById("login-form");
const emailInput = document.getElementById("teenzdev@gmail.com");
const passwordInput = document.getElementById("66666666");
const submit = document.getElementById("login-submit");
const status = document.getElementById("login-status");
const setupNotice = document.getElementById("setup-notice");
const showPassword = document.getElementById("show-password");

function showStatus(message, type) {
  status.textContent = message;
  status.hidden = false;
  status.className = "form-status";
  status.style.color = type === "error" ? "var(--a-bad)" : type === "ok" ? "var(--a-ok)" : "var(--a-muted)";
  status.setAttribute("role", type === "error" ? "alert" : "status");
}

function hideStatus() {
  status.hidden = true;
  status.textContent = "";
}

function fieldError(id, message) {
  const field = document.getElementById(id + "-field");
  const error = document.getElementById(id + "-error");
  if (!field || !error) return;
  field.classList.toggle("is-invalid", Boolean(message));
  error.hidden = !message;
  error.textContent = message || "";
}

function setLoading(isLoading) {
  submit.disabled = isLoading;
  submit.classList.toggle("is-loading", isLoading);
  submit.setAttribute("aria-busy", String(isLoading));
}

if (!configured) {
  setupNotice.hidden = false;
  form.querySelectorAll("input, button").forEach((node) => { node.disabled = true; });
  showStatus("Authentication is unavailable until the Supabase keys are added.", "error");
}

if (showPassword) {
  showPassword.addEventListener("change", () => {
    passwordInput.type = showPassword.checked ? "text" : "password";
  });
}

if (configured) {
  (async () => {
    try {
      const { createClient } = await import(CDN);
      const sb = createClient(config.url, config.anonKey);

      // Already signed in? Go straight to the dashboard.
      const { data: sessionData } = await sb.auth.getSession();
      if (sessionData.session) {
        window.location.replace("admin-dashboard.html");
        return;
      }

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        hideStatus();
        fieldError("email", "");
        fieldError("password", "");

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email)) {
          fieldError("email", "Enter a valid email address.");
          emailInput.focus();
          return;
        }
        if (password.length < 6) {
          fieldError("password", "Enter your password (at least 6 characters).");
          passwordInput.focus();
          return;
        }

        setLoading(true);
        showStatus("Signing in…", "info");

        const { error } = await sb.auth.signInWithPassword({ email, password });

        if (error) {
          setLoading(false);
          const message = /invalid login credentials/i.test(error.message)
            ? "Email or password is incorrect."
            : error.message;
          showStatus(message, "error");
          fieldError("password", " ");
          return;
        }

        // Signed in. Confirm this user is in the admins table.
        const { data: userData } = await sb.auth.getUser();
        const userId = userData.user && userData.user.id;
        const { data: adminRow, error: adminError } = await sb
          .from("admins")
          .select("user_id")
          .eq("user_id", userId)
          .maybeSingle();

        if (adminError || !adminRow) {
          await sb.auth.signOut();
          setLoading(false);
          showStatus("This account is not an authorised admin.", "error");
          return;
        }

        showStatus("Signed in. Opening the dashboard…", "ok");
        window.location.replace("admin-dashboard.html");
      });
    } catch (error) {
      showStatus("Could not reach Supabase. Check the network and the keys in config.js.", "error");
    }
  })();
}
