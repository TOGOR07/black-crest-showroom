# Black Crest — updating the shop

## Where the products live

The 28 starter products are written in `assets/js/data.js`.
Anything you change in the Studio is saved in that **browser's** storage and
takes priority over the built-in list on that device only.

Order of priority when the shop loads:

1. `localStorage` — edits made in the Studio on this phone/computer
2. `assets/data/catalog.json` — the published catalog, seen by every visitor
3. `assets/js/data.js` — the shipped 28 products

## Editing from your phone

1. Open `admin.html` (footer of the shop → **Studio**).
2. PIN is **1234** — change it in Settings → Device PIN.
3. Tap any product to edit the name, category, price, discount, sizes and colours.
   The stock switch on each row marks a piece sold out instantly.
4. **Bulk** applies one discount across a whole category in a single tap.
5. The FAB (+) adds a new product.

Everything saves the moment you tap Save — there is no separate publish step
for your own device.

## Publishing so customers see it

The site is static, so changes made on your phone stay on your phone until the
catalog file is replaced on the server.

1. Studio → Settings (gear icon) → **Download** (or **Copy JSON**).
2. Put that file on the server at `assets/data/catalog.json`, replacing the
   existing one.
3. Refresh the shop. Every visitor now sees the new prices.

To go back to the shipped list, replace `catalog.json` with `[]` and use
Settings → *Reset to the shipped catalog* on each device that has local edits.

## A note on the PIN

The PIN only stops someone casually opening the Studio on an unlocked phone.
It is stored in the browser, so anyone who can read the site's files can get
past it. Real protection needs a server with a login — worth adding if the shop
grows beyond one owner.

---
Website by **FAHAD TOGOR**
