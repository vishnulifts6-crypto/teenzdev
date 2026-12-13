/* ==========================================================================
   TEENZDEV — Consulting request form
   --------------------------------------------------------------------------
   Sends the request to the Supabase "enquiries" table (and EmailJS when it is
   configured). A success panel appears only when one of them accepts it.
   ========================================================================== */

(function () {
  "use strict";

  var form = document.getElementById("consult-form");
  if (!form) return;

  var config = window.TEENZDEV || {};
  var emailjsConfig = config.emailjs || {};
  var contactEmail = (config.contact && config.contact.email) || "";
  var supabaseConfig = config.supabase || {};
  var cmsReady = Boolean(supabaseConfig.url && supabaseConfig.anonKey);
  var mailReady = Boolean(
    emailjsConfig.publicKey && emailjsConfig.serviceId && emailjsConfig.templateId
  );
  var clientPromise = null;

  var startedAt = Date.now();
  var submitButton = form.querySelector('[type="submit"]');
  var label = submitButton ? submitButton.querySelector(".btn__label") : null;
  var status = document.getElementById("form-status");
  var successPanel = document.getElementById("consult-success-panel");
  var formHead = document.querySelector(".form-card__head");
  var honeypot = form.querySelector('[name="website"]');

  if (mailReady && typeof window.emailjs !== "undefined") {
    window.emailjs.init({ publicKey: emailjsConfig.publicKey });
  }

  function supabaseClient() {
    if (!clientPromise) {
      clientPromise = import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(
        function (module) {
          return module.createClient(supabaseConfig.url, supabaseConfig.anonKey, {
            auth: { persistSession: false, autoRefreshToken: false },
          });
        }
      );
    }
    return clientPromise;
  }

  var rules = {
    name: {
      test: function (value) { return value.trim().length >= 2; },
      message: "Enter your full name (at least 2 characters).",
    },
    email: {
      test: function (value) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim()); },
      message: "Enter a valid email address, for example name@company.com.",
    },
    need: {
      test: function (value) { return value.trim() !== ""; },
      message: "Choose what you need.",
    },
    budget: {
      test: function (value) { return value.trim() !== ""; },
      message: "Choose an estimated budget range.",
    },
    details: {
      test: function (value) { return value.trim().length >= 20; },
      message: "Describe your need in at least 20 characters.",
    },
    consent: {
      test: function (value, field) { return !field || field.checked; },
      message: "Please confirm that we may contact you about this request.",
    },
  };

  function fieldFor(name) {
    return form.querySelector('[name="' + name + '"]');
  }

  function wrapperFor(field) {
    return field ? field.closest(".field") || field.closest(".checkbox") : null;
  }

  function showError(name, message) {
    var field = fieldFor(name);
    if (!field) return;
    var wrapper = wrapperFor(field);
    if (wrapper) wrapper.classList.add("is-invalid");
    field.setAttribute("aria-invalid", "true");
    var error = document.getElementById(name + "-error");
    if (error) {
      error.textContent = message;
      field.setAttribute("aria-describedby", error.id);
    }
  }

  function clearError(name) {
    var field = fieldFor(name);
    if (!field) return;
    var wrapper = wrapperFor(field);
    if (wrapper) wrapper.classList.remove("is-invalid");
    field.removeAttribute("aria-invalid");
  }

  function validateField(name) {
    var field = fieldFor(name);
    var rule = rules[name];
    if (!field || !rule) return true;
    var valid = rule.test(field.value, field);
    if (valid) clearError(name);
    else showError(name, rule.message);
    return valid;
  }

  Object.keys(rules).forEach(function (name) {
    var field = fieldFor(name);
    if (!field) return;
    field.addEventListener("blur", function () { validateField(name); });
    var eventName = field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(eventName, function () {
      var wrapper = wrapperFor(field);
      if (wrapper && wrapper.classList.contains("is-invalid")) validateField(name);
    });
  });

  function showStatus(type, html) {
    if (!status) return;
    status.className = "form-status form-status--" + type + " is-visible";
    status.setAttribute("role", type === "error" ? "alert" : "status");
    var icon = type === "success"
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m20 6-11 11-5-5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 7v6" stroke-linecap="round"/><circle cx="12" cy="16.5" r=".9" fill="currentColor" stroke="none"/></svg>';
    status.innerHTML = icon + "<span>" + html + "</span>";
  }

  function hideStatus() {
    if (!status) return;
    status.className = "form-status";
    status.removeAttribute("role");
    status.innerHTML = "";
  }

  function emailLink() {
    return contactEmail
      ? '<a href="mailto:' + contactEmail + '">' + contactEmail + "</a>"
      : "the contact address in the site config";
  }

  function setLoading(isLoading) {
    if (!submitButton) return;
    submitButton.disabled = isLoading;
    submitButton.classList.toggle("is-loading", isLoading);
    submitButton.setAttribute("aria-busy", String(isLoading));
    if (label) {
      label.textContent = isLoading ? "Sending…" : "Send to the consulting team";
    }
  }

  function resetFormState() {
    form.reset();
    Object.keys(rules).forEach(clearError);
    hideStatus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (!submitButton) return;

    hideStatus();

    var firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      if (!validateField(name) && !firstInvalid) firstInvalid = fieldFor(name);
    });

    if (firstInvalid) {
      firstInvalid.focus({ preventScroll: false });
      showStatus("error", "Please check the highlighted fields and try again.");
      return;
    }

    if (honeypot && honeypot.value.trim() !== "") {
      showStatus("error", "This request could not be verified. Please email us at " + emailLink() + ".");
      return;
    }

    if (Date.now() - startedAt < 2500) {
      showStatus("error", "Please take a moment to review your request, then submit again.");
      return;
    }

    if (!cmsReady && !mailReady) {
      showStatus(
        "error",
        "The form is not connected yet. Please email us at " + emailLink() +
          " and our team will reply within one business day."
      );
      return;
    }

    var needSelect = fieldFor("need");
    var needLabel = needSelect.options[needSelect.selectedIndex].textContent;
    var name = fieldFor("name").value.trim();
    var email = fieldFor("email").value.trim();
    var phone = fieldFor("phone") ? fieldFor("phone").value.trim() : "";
    var business = fieldFor("business") ? fieldFor("business").value.trim() : "";
    var budget = fieldFor("budget").value;
    var timeline = fieldFor("timeline") ? fieldFor("timeline").value : "";
    var callTime = fieldFor("call-time") ? fieldFor("call-time").value.trim() : "";
    var details = fieldFor("details").value.trim();

    var lines = ["Consulting request: " + needLabel, "Budget: " + budget];
    if (phone) lines.push("Phone / WhatsApp: " + phone);
    if (business) lines.push("Business: " + business);
    if (timeline) lines.push("Timeline: " + timeline);
    if (callTime) lines.push("Best time to reach: " + callTime);
    lines.push("", details);

    var messageText = lines.join("\n");

    setLoading(true);

    var saveEnquiry = cmsReady
      ? supabaseClient()
          .then(function (client) {
            return client.from("enquiries").insert({
              name: name,
              email: email,
              business: business,
              project_type: "consulting",
              budget: budget,
              message: messageText,
            });
          })
          .then(function (result) {
            if (result.error) throw result.error;
            return "saved";
          })
      : Promise.reject(new Error("off"));

    var sendMail = mailReady
      ? window.emailjs
          .send(emailjsConfig.serviceId, emailjsConfig.templateId, {
            from_name: name,
            from_email: email,
            business_name: business || "Not provided",
            project_type: "consulting — " + needLabel,
            budget: budget,
            message: messageText,
            reply_to: email,
            sent_at: new Date().toISOString(),
          })
          .then(function () {
            return "sent";
          })
      : Promise.reject(new Error("off"));

    Promise.allSettled([saveEnquiry, sendMail])
      .then(function (results) {
        var delivered = results.some(function (result) {
          return result.status === "fulfilled";
        });

        setLoading(false);

        if (!delivered) {
          showStatus(
            "error",
            "Your request did not send. Please try again, or email us directly at " + emailLink() + "."
          );
          return;
        }

        hideStatus();
        if (successPanel) {
          successPanel.classList.add("is-visible");
          successPanel.setAttribute("tabindex", "-1");
          successPanel.focus({ preventScroll: true });
        } else {
          showStatus("success", "Thank you. Our consulting team will contact you.");
        }
        if (formHead) formHead.hidden = true;
        form.hidden = true;
        resetFormState();
      })
      .catch(function () {
        setLoading(false);
        showStatus(
          "error",
          "Your request did not send. Please try again, or email us directly at " + emailLink() + "."
        );
      });
  });

  var again = document.querySelector("[data-send-again]");
  if (again) {
    again.addEventListener("click", function () {
      if (successPanel) successPanel.classList.remove("is-visible");
      if (formHead) formHead.hidden = false;
      form.hidden = false;
      startedAt = Date.now();
      var first = fieldFor("name");
      if (first) first.focus();
    });
  }
})();
