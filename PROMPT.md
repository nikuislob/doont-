# Prompt: Meesho clone with admin UPI / QR panel

Copy and paste this prompt into Cursor (or another coding agent) to rebuild or extend this project:

---

Build a **Meesho-style e-commerce clone** as a modern React + TypeScript (Vite) web app with these requirements:

## Storefront
1. Brand the site like Meesho (pink accent, bold brand name in the hero — not just in the nav).
2. Show a full-bleed fashion hero on the home page with one headline, one short supporting line, and one CTA.
3. Catalog the **20 most selling Meesho-style items** (demo data is fine): kurtis, sarees, men’s tees, earrings, handbags, bedsheets, kitchen containers, mobile covers, sandals, watches, formal shirts, kurti-palazzo sets, hair accessories, cushion covers, kids shorts, western tops, steel bottles, anklets, track pants, makeup brushes.
4. Each product needs: name, category, selling price, MRP, discount %, rating, review count, units sold, image, short description.
5. Product grid with add-to-cart, product detail page, cart page with quantity controls, and checkout.

## Payments (UPI)
6. Checkout must support **UPI payment**:
   - Show merchant name, UPI ID, amount, “Copy UPI ID”, and “Open UPI app” deep link (`upi://pay?...`).
   - Show a QR code: use an admin-uploaded custom QR if set; otherwise auto-generate a QR from the UPI payment payload.
7. After the customer pays, collect a UPI transaction / UTR ID and place the order.

## Admin panel
8. Add an **/admin** page (simple password gate, e.g. `admin123` for demo).
9. Admin can **update**:
   - Merchant / payee name
   - UPI ID
   - Upload or remove a custom **QR image**
10. Persist payment settings in `localStorage` so checkout always uses the latest UPI/QR.
11. Show a live checkout preview of the current saved UPI/QR on the admin page.

## UX / tech
12. Mobile-responsive, fast, no backend required for the demo.
13. Use React Router for routes: `/`, `/product/:id`, `/cart`, `/checkout`, `/admin`.
14. Keep cart in `localStorage`.
15. Clean, intentional motion (hero drift + card hover + content fade-in). Avoid generic purple SaaS styling; follow Meesho’s pink retail look.
16. Include a README with run instructions and the admin password.

Deliver a working app I can run with `npm install && npm run dev`.

---

## Optional follow-ups you can add to the prompt
- Add order history list in admin
- Add product CRUD in admin
- Connect a real backend / database
- Generate QR locally with a library instead of an external QR API
