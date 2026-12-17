/* ==========================================================================
   TEENZDEV — Site configuration
   --------------------------------------------------------------------------
   These values are PUBLIC identifiers, not secrets. The Supabase anon key is
   designed to run in the browser: Row Level Security decides what it may do.
   Never put a private API key, the Supabase service_role key or an SMTP
   password in this file.

   Before launch:
   1. Create the Supabase project and run supabase/schema.sql (see
      supabase/README.md).
   2. Paste the project URL and anon public key below.
   3. Create the EmailJS service and template, then paste its public key.
   4. Set the real domain, email address, WhatsApp number and Instagram URL.
   ========================================================================== */

window.TEENZDEV = {
  siteUrl: "https://www.teenzdev.com", // PLACEHOLDER: replace with the live domain

  supabase: {
    url: "https://fbfkahgynbfbivfknfqe.supabase.co", // PLACEHOLDER: https://YOUR-PROJECT.supabase.co
    anonKey: "sb_publishable_cOl0mxRmyi7_LravAXuWfw_tj_EtbBS", // PLACEHOLDER: anon public key (safe to publish)
    bucket: "media",
  },

  contact: {
    email: "teenzdev@gmail.com", // PLACEHOLDER: replace with the real inbox
    whatsapp: "", // PLACEHOLDER: full international number, digits only, e.g. "919876543210"
    instagram: "https://www.instagram.com/teenz.dev", // PLACEHOLDER: the real profile
  },

  emailjs: {
    publicKey: "4OmSpOAvgbarITmPJ", // PLACEHOLDER: EmailJS public key
    serviceId: "service_kugxxsl", // PLACEHOLDER: EmailJS service ID
    templateId: "template_mvpjzbm", // PLACEHOLDER: EmailJS template ID
  },

  
};
