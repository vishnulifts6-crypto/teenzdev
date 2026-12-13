"""One-off migration: colour toggle, consulting link, new service links."""

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = [
    "index.html", "about.html", "services.html", "work.html",
    "project-details.html", "contact.html", "404.html",
]

HEAD = '''  <script>
    try {
      if (localStorage.getItem("teenzdev-theme") === "light") {
        document.documentElement.setAttribute("data-theme", "light");
      }
    } catch (error) {}
  </script>
'''

TOGGLE = '''      <button class="theme-toggle" type="button" aria-label="Switch to day mode" aria-pressed="false" data-theme-toggle title="Switch to day mode">
        <svg class="theme-toggle__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke-linejoin="round"/></svg>
        <svg class="theme-toggle__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6" stroke-linecap="round"/></svg>
      </button>
'''

LOGO = (
    '<img class="brand__logo brand__logo--on-dark" src="assets/images/teenzdev-logo-horizontal.png" '
    'alt="TEENZDEV" width="640" height="117" decoding="async">\n'
    '        <img class="brand__logo brand__logo--on-light" src="assets/images/teenzdev-logo-horizontal-dark.png" '
    'alt="" aria-hidden="true" width="640" height="117" decoding="async">'
)

OLD_LOGO = (
    '<img class="brand__logo" src="assets/images/teenzdev-logo-horizontal.png" '
    'alt="TEENZDEV" width="640" height="117" decoding="async">'
)


def migrate(text):
    if "data-theme-toggle" not in text:
        text = text.replace("</head>", HEAD + "</head>", 1)
        text = text.replace(
            "</body>",
            '  <script defer src="assets/js/theme.js"></script>\n</body>',
            1,
        )

        text = re.sub(
            r'(<button class="nav__toggle")',
            TOGGLE + r"\1",
            text,
            count=1,
        )

        text = re.sub(
            r'(<a class="nav__link" href="services.html"[^>]*>Services</a>)',
            r'\1\n        <a class="nav__link" href="consult.html">Consulting</a>',
            text,
            count=1,
        )

        text = re.sub(
            r'(<ul class="mobile-menu__list">)(.*?)(</ul>)',
            lambda m: m.group(1)
            + m.group(2)
            + '        <li><a class="mobile-menu__link" href="consult.html"><span>06</span>Consulting</a></li>\n      '
            + m.group(3),
            text,
            count=1,
            flags=re.S,
        )

    text = text.replace(OLD_LOGO, LOGO)

    text = text.replace(
        '<li><a class="footer-link" href="services.html#ui-ux-design">UI / UX design</a></li>',
        '<li><a class="footer-link" href="services.html#storytelling-websites">Storytelling websites</a></li>\n'
        '            <li><a class="footer-link" href="services.html#scroll-websites">Scroll websites</a></li>',
    )

    text = text.replace(
        '<li><a class="footer-link" href="contact.html">Contact</a></li>',
        '<li><a class="footer-link" href="contact.html">Contact</a></li>\n'
        '            <li><a class="footer-link" href="consult.html">Consulting</a></li>',
    )

    text = text.replace(
        '<li><a class="footer-link" href="contact.html">Project enquiries</a></li>',
        '<li><a class="footer-link" href="contact.html">Project enquiries</a></li>\n'
        '            <li><a class="footer-link" href="payments.html">Payments</a></li>',
    )

    return text


for name in PAGES:
    path = ROOT / name
    if not path.exists():
        continue
    source = path.read_text(encoding="utf-8")
    output = migrate(source)
    path.write_text(output, encoding="utf-8", newline="\n")
    print(name, "toggle" if "data-theme-toggle" in output else "-", "logo",
          output.count("brand__logo--on-light"))
