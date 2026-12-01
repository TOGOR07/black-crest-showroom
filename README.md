# Black Crest Showroom

Premium menswear storefront for **Black Crest Showroom** — *Timeless style. Modern essence.*

A fully animated, mobile-first shop with a built-in catalog manager, written in plain
HTML, CSS and JavaScript. No build step, no framework, no dependencies to install.

---

## What is in here

| File | What it does |
|---|---|
| `index.html` | The shop |
| `admin.html` | Black Crest Studio — the catalog manager |
| `assets/css/style.css` | Shop styling, animation and the light/dark themes |
| `assets/css/admin.css` | Studio styling |
| `assets/js/data.js` | The 28 starter products + the SVG garment illustrator |
| `assets/js/app.js` | Shop behaviour — cart, filters, search, checkout |
| `assets/js/admin.js` | Studio behaviour — editing, discounts, export/import |
| `assets/data/catalog.json` | The published catalog (see *Publishing* below) |
| `START.bat` | Double-click to run the site locally |

## Running it

Double-click **`START.bat`**. It starts a small local server and opens the browser:

- Shop — <http://localhost:5180>
- Studio — <http://localhost:5180/admin.html>

Keep the black console window open while you browse; closing it stops the site.

Prefer the command line?

```bash
python -m http.server 5180
```

Opening `index.html` directly also works, but the browser blocks reading
`catalog.json` from `file://`, so a published catalog will not load that way.

## The shop

- 28 products across six categories, each drawn as an SVG illustration generated
  from its garment type and colour — no photography needed
- Filter by category, size, colour and price; sort, search and paginate
- Cart and wishlist that survive a refresh, with a free-delivery progress bar
- Quick view, full checkout flow with COD / bKash / card, and order confirmation
- Dark and light themes
- Film grain, pointer spotlight, scroll-reactive marquees, 3D card tilt,
  a desktop section rail and an app-style bottom bar on phones

## The Studio

Open `admin.html` (or tap **Studio** in the shop footer) to manage the catalog
from a phone.

- Default PIN is **1234** — change it under Settings
- Edit name, category, sizes, colours, price and discount; quick-discount buttons
  apply 10–40% off in one tap
- Flick the stock switch to mark a piece sold out
- **Bulk** applies one discount across a whole category
- The **+** button adds a product

Changes save instantly to that browser's storage.

## Publishing price changes

The site is static, so edits made on your phone stay on your phone until the
catalog file is replaced.

1. Studio → Settings → **Download** (or **Copy JSON**)
2. Replace `assets/data/catalog.json` with that file
3. Commit and push — every visitor now sees the new prices

Load order: local Studio edits → `catalog.json` → the built-in list in `data.js`.

Full detail in [PUBLISH.md](PUBLISH.md).

## A note on the PIN

The Studio PIN only stops someone casually opening the page on an unlocked
phone. It lives in the browser and is visible in the source, so it is **not**
real security. Protecting the catalog properly needs a server with a login —
worth adding if the shop grows past a single owner.

---

Website by **FAHAD TOGOR**
