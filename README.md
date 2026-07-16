# Meesho Clone — Bestsellers + Admin UPI/QR

A Meesho-style shopping demo with:

- **20 bestselling products** (fashion, home, beauty, kitchen)
- Cart + UPI checkout (QR + UPI ID + deep link)
- **Admin panel** to update UPI ID or upload a custom payment QR

## Run

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

## Admin panel

1. Go to **Admin** in the nav (`/admin`)
2. Password: `admin123`
3. Update **merchant name**, **UPI ID**, and optionally upload a **QR image**
4. Save — checkout immediately uses the new settings (stored in `localStorage`)

If no custom QR is uploaded, checkout auto-generates a QR from the UPI payment string.

## Routes

| Path | Page |
|------|------|
| `/` | Home + top 20 bestsellers |
| `/product/:id` | Product detail |
| `/cart` | Cart |
| `/checkout` | UPI payment + place order |
| `/admin` | UPI / QR settings |

## Rebuild prompt

See [`PROMPT.md`](./PROMPT.md) for a ready-to-paste prompt that describes this whole app.

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run preview  # preview production build
npm run lint     # oxlint
```
