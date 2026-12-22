# Scents by Racheal

A simple, mobile-first website for **Scents by Racheal**, a small perfume business in
Accra, Ghana. It shows a hand-picked range of sealed, long-lasting perfumes, lets people
search and filter, helps them find a scent with a 3-question quiz, and sends every order
straight to WhatsApp. No cart, no login, no online payment.

**Live site:** https://scents-by-racheal.vercel.app/

---

## Tech

Plain **HTML, CSS and vanilla JavaScript** — no framework and no build step. It's a single
page; the product pages and the quiz are shown and hidden with JavaScript, and the URL hash
(e.g. `#/perfume/khair`) keeps the browser back button and shareable links working.

```
index.html     markup + SEO / Open Graph tags
styles.css     all styling (black & white, Inter + Cormorant for the logo)
app.js         routing, search, filters, quiz, product pages, WhatsApp links
products.js    the product list — the one file you edit to add perfumes
favicon.svg    the "S" favicon
images/        product photos (see below)
```

---

## Add a new perfume

1. Open **`products.js`** and copy one of the product objects inside the `PRODUCTS` array.
2. Give it a **unique `id`** (lowercase, no spaces — e.g. `"sultan"`). This id is also the
   image name and the page URL.
3. Fill in the fields (name, brand, gender, price, notes, etc.). The comment at the top of
   `products.js` explains every field.
4. Add **two photos** to the `images/` folder, named after the id:
   - `images/<id>-bottle.jpg`
   - `images/<id>-box.jpg`

   Square photos (e.g. 1000 × 1000) look best. Until you add them, the site shows a tidy grey
   placeholder with the perfume's name, so nothing ever looks broken.
5. Save, commit and push to `main` — the live site redeploys automatically.

That's it. No other file needs to change.

---

## Change the WhatsApp number

The number lives in **one place**. Open `app.js` and edit the line near the top:

```js
var WA_NUMBER = "233542802959";
```

Use the full international number with no `+`, spaces or dashes (e.g. `233XXXXXXXXX`). Every
"Order on WhatsApp" button uses it automatically. The visible "+233 54 280 2959" text in the
footer is in `index.html` if you want to update how it reads.

---

## Run it locally

It's just static files, so any static server works. The quickest:

```bash
npx serve .
```

Then open the URL it prints (usually http://localhost:3000). You can also use
`python3 -m http.server` and open http://localhost:8000.

---

## Deploy

The site is hosted on **Vercel** and connected to this GitHub repo. Every push to the `main`
branch redeploys automatically. It's a static site — no build command, and the output
directory is the repository root.

### Add a custom domain later

If you buy a domain (e.g. `scentsbyracheal.com`):

1. In the Vercel dashboard, open the **scents-by-racheal** project → **Settings → Domains**.
2. Add your domain and follow the DNS instructions Vercel shows (usually an `A` record or a
   `CNAME` at your domain registrar).
3. Vercel issues the HTTPS certificate for you. Once DNS propagates, the site is live on your
   own domain — no code change needed.
