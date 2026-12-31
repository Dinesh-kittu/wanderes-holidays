# Wanderes Holidays website

Responsive React + Vite starter website with one-page scrolling sections, day/night theme, destination cards, traveller categories, meal examples and WhatsApp enquiry form.

## 1. Install
Install Node.js (LTS), then open this folder in VS Code. In VS Code choose Terminal -> New Terminal and run:

```bash
npm install
npm run dev
```

Open the local address Vite prints (usually http://localhost:3000).

## 2. Important customisation before publishing
1. Open `src/main.jsx` and replace `917538818137` in `whatsappNumber` with your WhatsApp business number, digits only including country code.
2. Replace the sample review text with real customer reviews and get permission to publish them.
3. Replace sample partner placeholders with partner names and public business contact details only after permission.
4. Confirm actual food menus, prices, accommodation and travel availability. Current prices are illustrative only.
5. Add the founder's verified experience details; do not publish the sample note unchanged.
6. Review destination photos, image licensing and all business claims before launch.

## 3. Build for hosting
```bash
npm run build
```
Upload the generated `dist` folder to a static hosting provider (for example Netlify, Vercel or Cloudflare Pages). No backend/database is included yet. Enquiry details are passed to WhatsApp; they are not saved in a database.

## 4. Image notes
The demo uses remotely hosted Unsplash image URLs. Internet is required to load them. Replace them with your own licensed photos for production. The logo is `public/logo.svg` and can be edited as an SVG file.
