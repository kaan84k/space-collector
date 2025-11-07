# Space Collector (React + Vite + Tailwind)

A lightweight, kiosk-friendly mini-game. Collect products, dodge obstacles, track scores.

## Run locally

```bash
# 1) install deps
npm install

# 2) start dev server
npm run dev

# 3) build for production
npm run build && npm run preview
```

## Storage

The code references `window.storage`. This project ships a shim (`src/storage.js`) that uses `localStorage` behind the scenes so you can run it anywhere. If your host injects a real `window.storage`, it will be used instead.

## Deploy options

### Option A: Vercel (recommended)
1. Create a new Vercel project, **Import** this repo.
2. Framework preset: **Vite**. No extra build settings needed.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Deploy.

### Option B: Netlify
1. New site from Git
2. Build Command: `npm run build`
3. Publish directory: `dist`

### Option C: Static hosting (Nginx, Apache, S3, etc.)
1. Run `npm run build`
2. Serve the `dist/` folder as static content.

## Customizing products

Persist your own product list by pushing an array to `window.storage` under the key `game-products` **before** launching the game or via DevTools console:

```js
window.storage.set('game-products', JSON.stringify([
  { id: 1, name: 'Gadget', color: 'bg-blue-500', points: 10, icon: '🎯', image: '' },
  { id: 2, name: 'Widget', color: 'bg-green-500', points: 15, icon: '⭐', image: '' },
  { id: 3, name: 'Premium', color: 'bg-purple-500', points: 20, icon: '💎', image: '' },
]));
```

User scores are stored in the same way under `game-results`.
