# Ekta Seat Lagbe? — React frontend

Migrated from the V3 homepage to React, TypeScript and Tailwind CSS 3, with a JavaScript utility. Includes existing local images, content, links, native FAQ and stateful mobile navigation.

## Run locally
Install Node.js 22 LTS (or compatible version), then open this folder in VS Code.

```bash
npm install
npm run dev
```
Open the URL shown by Vite (normally http://localhost:5173).

```bash
npm run build
npm run preview
```

## Structure
- `src/components/Header.tsx`: announcement, desktop/mobile navigation
- `src/components/Home.tsx`: all homepage sections
- `src/components/Footer.tsx`: footer and WhatsApp
- `src/utils.js`: JavaScript external link helper
- `tailwind.config.js`: brand tokens
- `public/images`: original V3 images

## Pending
Exam portal and results URLs are not supplied. Those placeholders remain inactive. No backend, database or admin panel included. Exam and admission stay external. Dependencies must be installed before build verification.

## Animated edition
CSS entrance, dropdown, hover and FAQ animations plus TypeScript IntersectionObserver scroll reveal. Respects reduced-motion preference. GST course panel now includes the selected landscape rainy-night exam preparation image, optimized as WebP, with a full-size link. Facebook, YouTube, Telegram, email and WhatsApp links are configured. External exam portal and results URLs remain pending. No extra animation dependencies.

## V6
Compact GST card, admission status, statistics, expand icon and subtle rain and lamp-glow CSS overlays. Timer, cat and steam in the photo remain static.
