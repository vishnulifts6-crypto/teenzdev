# TEENZDEV

**Young Minds. Big Digital Ideas.**

A production-ready, six-page website for TEENZDEV, an independent web development
studio. Built with HTML5, CSS3, vanilla JavaScript, GSAP and GSAP ScrollTrigger.
No framework, no CSS library, no build step required for development.

---

## 1. What is included

| Page | File | Purpose |
| --- | --- | --- |
| Home | `index.html` | Hero, services, featured work, why TEENZDEV, process, CTA |
| About | `about.html` | Studio introduction, vision, mission, approach, values |
| Services | `services.html` | Eight service sections with anchors, benefits and tech |
| Work | `work.html` | Filterable gallery of nine clearly labelled concept projects |
| Project details | `project-details.html` | Reusable concept project template (`?project=slug`) |
| Contact | `contact.html` | Validated enquiry form, contact methods, FAQ |
| Not found | `404.html` | Friendly error page (`noindex`) |
| Admin sign in | `admin-login.html` | Supabase Auth sign in (`noindex`) |
| Admin dashboard | `admin-dashboard.html` | Theme, projects, services, content, testimonials, enquiries, SEO (`noindex`) |

Supporting files: `sitemap.xml`, `robots.txt`, `manifest.webmanifest`,
`favicon.ico`, `assets/`, `vercel.json`, `.gitignore`, `package.json`,
`scripts/build.mjs`.

### Design system

Colours and tokens live at the top of `assets/css/style.css`:

- Background `#0B0C10`, secondary `#12141B`, card `#171922`
- Text `#F5F5F7`, muted `#A1A1AA`, accent `#9B83FF`, border `#262630`
- Type: Space Grotesk (display), Inter (body), Instrument Serif (editorial accents)

### JavaScript modules

- `navigation.js`: sticky header state, accessible mobile menu, scroll progress, year
- `main.js`: FAQ accordion, contact link configuration, service prefill
- `projects.js`: work filtering and project detail rendering
- `contact.js`: validation, spam checks, Supabase and EmailJS submission, honest states
- `animations.js`: GSAP reveals, hero timeline, subtle parallax
- `config.js`: public site configuration, including the Supabase URL and anon key
- `site-data.js`: reads published content from Supabase and applies theme, copy,
  services, testimonials, SEO and contact details; falls back to the built-in HTML
- `admin/login.js`: Supabase Auth sign in and admin check
- `admin/dashboard.js`: every admin section, CRUD, image uploads, states

---

## 2. Run locally

Any static server works. From this folder:

```bash
python -m http.server 8080
```

Open `http://127.0.0.1:8080/`. A server is needed because the pages use relative
paths and query parameters.

To test the production output:

```bash
npm install
npm run build
python -m http.server 8080 --directory dist
```

`npm run build` copies the site to `dist/` and minifies CSS and JavaScript with
esbuild. It does not touch HTML, images or SEO files.

---

## 3. Configure before launch

All public settings are in `assets/js/config.js`:

```js
window.TEENZDEV = {
  siteUrl: "https://www.teenzdev.com",            // PLACEHOLDER
  contact: {
    email: "teenzdev@gmail.com",                  // PLACEHOLDER
    whatsapp: "",                                 // PLACEHOLDER (digits only, e.g. 919876543210)
    instagram: "https://www.instagram.com/teenz.dev" // PLACEHOLDER
  },
  emailjs: {
    publicKey: "",                                // PLACEHOLDER
    serviceId: "",                                // PLACEHOLDER
    templateId: ""                                // PLACEHOLDER
  }
};
```

- **Email**: set the real inbox. Every email link and the mobile menu use it.
- **WhatsApp**: set a full international number with digits only. Until it is set,
  WhatsApp links stay hidden (no broken links).
- **Instagram**: set the real profile URL.
- **Domain**: replace `https://www.teenzdev.com` in all HTML canonical/Open Graph
  tags, JSON-LD, `sitemap.xml` and `robots.txt`. A find-and-replace across the
  project is enough.

### Contact form (EmailJS)

The form is already validated and wired to EmailJS. It does not pretend to send:
if the three EmailJS values are empty, the visitor sees a clear message with the
email address instead of a fake success state.

1. Create an account at <https://www.emailjs.com/>.
2. Add an email service (for example Gmail or a custom SMTP service).
3. Create a template with these variables:
   `from_name`, `from_email`, `business_name`, `project_type`, `budget`,
   `message`, `reply_to`, `sent_at`.
4. Copy the public key, service ID and template ID into `config.js`.
5. In the EmailJS dashboard, restrict allowed origins to your domain and enable
   rate limits. The public key is not a secret, but it must not be abused.
6. Set the template "To email" to your inbox and reply-to to `{{reply_to}}`.

Spam protection: a hidden honeypot field plus a minimum time check. Server-side
validation is still recommended if you later add a backend.

Private SMTP passwords and API secrets must never be placed in `config.js` or any
front-end file.

---

## 4. Deploy to Vercel

1. Push this folder to a Git repository.
2. Import the repository at <https://vercel.com/new>.
3. Vercel reads `vercel.json`:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Framework preset: Other
4. Deploy. HTTPS, Brotli compression and caching are handled by Vercel.
5. Add the custom domain, then update the domain placeholders and redeploy.

`vercel.json` also sets security headers: `X-Content-Type-Options`,
`Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`, HSTS and a Content
Security Policy that allows Google Fonts, jsDelivr (GSAP, EmailJS) and the
EmailJS API. If you add a new third-party script, update the CSP in the same file.

URLs keep the `.html` extension so the canonical tags, sitemap and internal links
stay identical to the deployed URLs. If you prefer extensionless URLs, enable
`cleanUrls` in `vercel.json` and update all canonical tags, the sitemap and
internal links at the same time.

---

## 5. Replace the demo projects

All nine projects are concepts, not client work, and are labelled "Concept" in
the interface. To add real work:

1. Add the screenshot to `assets/images/projects/` (WebP or AVIF preferred,
   1200 × 900, compressed).
2. Add an entry to `PROJECTS` in `assets/js/projects.js` with the same fields.
3. Add a card to `work.html` with `data-category` set to one of:
   `business`, `ecommerce`, `restaurant`, `landing`, `creative`, `portfolio`.
4. Update the filter counts in the buttons and `data-work-count`.
5. Remove the concept label only when the work is real and approved by the client.
6. Update `sitemap.xml` `lastmod` when content really changes.

Project detail pages use `project-details.html?project=slug`. The default page
content is the Kova concept, so the page still works without JavaScript.

---

## 6. SEO checklist

Included:

- Unique title, meta description, canonical URL and Open Graph/Twitter tags per page
- Semantic HTML, one `h1` per page, logical heading order, skip link
- Descriptive image alt text, width/height attributes, lazy loading below the fold
- JSON-LD: Organization, WebSite, ProfessionalService, AboutPage, CollectionPage,
  Service ItemList, CreativeWork, ContactPage, BreadcrumbList
- XML sitemap with absolute HTTPS URLs and one entry per indexable page
- `robots.txt` with the sitemap URL, assets left crawlable
- Web app manifest and favicons
- Branded 1200 × 630 social image at `assets/images/og-cover.png`

Not included on purpose: ratings, reviews, addresses, phone numbers, awards or
client claims. Add them only when they are real. Local business keywords should
only be added once a genuine service area is confirmed.

After launch, submit the sitemap in Google Search Console and Bing Webmaster
Tools, then validate the structured data with the Rich Results Test.

---

## 7. Performance and accessibility

- No framework or CSS library; one font request, GSAP from a CDN
- Hero image uses `fetchpriority="high"`; other images lazy-load
- SVG demo artwork keeps image weight small and stays crisp
- Animations respect `prefers-reduced-motion` and content stays visible without
  JavaScript or if the GSAP CDN fails
- Keyboard navigation, visible focus rings, labelled form fields, ARIA states,
  reduced-motion support, colour contrast checked against the dark palette
- Minified CSS/JS in `dist/` through the build script

For the best real-world scores, replace the demo SVGs with compressed WebP/AVIF
photos of real projects, keep the same dimensions, and re-measure with Lighthouse
on the deployed HTTPS URL. No score is claimed here.

---

## 7b. Admin panel and Supabase

The admin panel is a separate area. It is not linked from the public navigation.

| Page | File |
| --- | --- |
| Sign in | `admin-login.html` |
| Dashboard | `admin-dashboard.html` |

### Setup

1. Create a Supabase project. Run `supabase/schema.sql` in the SQL editor.
2. Create an auth user, then add that user to `public.admins` (SQL in
   `supabase/README.md`).
3. Put the project URL and **anon public** key in `assets/js/config.js`.
4. Sign in at `/admin-login.html`.

### Security

- Passwords are checked by Supabase Auth on the server. There is no frontend
  password check.
- Row Level Security is on for every table. Visitors read only published rows
  and can insert an enquiry. Everything else needs a user in `public.admins`.
- Images live in the public `media` bucket; only admins can upload or delete.
- Only the anon key is in the browser. The service role key is never used in
  frontend code.
- Admin pages send `noindex, nofollow` and `robots.txt` disallows them.

### What the admin panel changes on the public site

| Section | Appears on |
| --- | --- |
| Theme colours | Every page (CSS variables) |
| Projects | Homepage featured grid, `work.html`, `project-details.html` |
| Services | Homepage "What we do" grid |
| Content | Hero headline and text, tagline, about block, CTA buttons, hero image |
| Testimonials | Homepage testimonial section (hidden until one is published) |
| Enquiries | Stored from the contact form; visible only in the admin |
| SEO and social | Title and description on the homepage, favicon, share image, email, WhatsApp, Instagram |

The services page keeps its long editorial sections. Publish a service to change
its homepage card; edit `services.html` to change the long-form copy.

Without Supabase keys, the public site keeps its built-in HTML and the admin
pages show a setup notice. The contact form says it is not connected; it never
fakes a success message.

---

## 8. What was verified

Checked locally:

- All internal links, anchors, image paths and asset paths resolve (script check)
- Unique titles and descriptions, canonicals, sitemap, robots, manifest, JSON-LD
  parse successfully; no duplicate IDs
- Every image has alt text plus width and height
- JavaScript passes `node --check`; JSON and XML files parse
- Work category filtering returns the right cards and count
- Project detail page updates title, facts, gallery and next-project link from
  `?project=`
- No console errors on the home page; GSAP and ScrollTrigger load
- No horizontal overflow at 390 px and 1440 px; mobile menu toggles ARIA state
  and locks background scroll
- Desktop and mobile views inspected in Chromium; production build runs

Not verified, because it needs real credentials or external tools:

- A live EmailJS send (the form intentionally shows a configuration message
  until keys are added)
- Admin sign in and CRUD against a live Supabase project: the code is complete,
  but no project exists yet, so no row was ever written or read from it
- Lighthouse scores on a deployed URL
- Cross-browser testing beyond Chromium
- Screen reader testing on real assistive technology

---

## 9. Remaining placeholders

Search the project for `PLACEHOLDER` and `teenzdev.com`:

- Domain in canonical, Open Graph, JSON-LD, sitemap and robots
- Real email address, WhatsApp number and Instagram profile
- Supabase project URL and anon key in `assets/js/config.js`
- EmailJS public key, service ID and template ID
- Real client projects, screenshots and case studies

The supplied logo was converted into transparent PNG assets:

- `assets/images/teenzdev-logo-horizontal.png` — header and footer lockup
- `assets/images/teenzdev-logo.png` — vertical lockup (admin pages)
- `assets/images/teenzdev-mark.png` — mark only
- `assets/images/favicon.png`, `icon-192.png`, `icon-512.png`, `favicon.ico`
- `scripts/logo.py` rebuilds them from the original image if the logo changes

---

© 2026 TEENZDEV. All rights reserved.
