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
    url: "", // PLACEHOLDER: https://YOUR-PROJECT.supabase.co
    anonKey: "", // PLACEHOLDER: anon public key (safe to publish)
    bucket: "media",
  },

  contact: {
    email: "hello@teenzdev.com", // PLACEHOLDER: replace with the real inbox
    whatsapp: "", // PLACEHOLDER: full international number, digits only, e.g. "919876543210"
    instagram: "https://www.instagram.com/teenzdev", // PLACEHOLDER: the real profile
  },

  emailjs: {
    publicKey: "", // PLACEHOLDER: EmailJS public key
    serviceId: "", // PLACEHOLDER: EmailJS service ID
    templateId: "", // PLACEHOLDER: EmailJS template ID
  },

  /* Hosted payment pages. Create one link per provider in its dashboard:
     Razorpay: Dashboard > Payment Pages (or a Payment Button link)
     Stripe:   Dashboard > Payment links
     Paste only the public https:// link. No API keys go in this file. */
  payments: {
    razorpay: {
      label: "Razorpay",
      link: "", // PLACEHOLDER: https://razorpay.me/@your-page
    },
    stripe: {
      label: "Stripe",
      link: "", // PLACEHOLDER: https://buy.stripe.com/xxxx
    },
  },
};
