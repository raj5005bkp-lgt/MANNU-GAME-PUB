# Mannu Games — Static Android APK Storefront

Mannu Games is a static React + Vite + TypeScript Android game storefront powered by a local JSON catalogue (`src/data/games.json`), individual PNG game icons in `public/games/`, and **GitHub Releases** for Android APK distribution.

## Architecture Overview

- **Zero Databases**: No Firebase, Supabase, or external backend required.
- **Single Source of Truth**: All game titles, metadata, icons, banners, and APK download links live in `src/data/games.json`.
- **PNG Game Icons**: Individual icons are stored in `public/games/` (`paper-boat.png`, `sky-temple.png`, `clockwork-finch.png`) and served at `/games/<filename>.png`.
- **GitHub Releases APK Hosting**: Every Install button and fallback direct download link points directly to its corresponding GitHub Releases `.apk` asset URL.
- **Static Hosting Ready**: Includes `public/_redirects` for clean SPA deep linking (`/games/<slug>`, `/about`, `/contact`, `/privacy`).

## Local Development

```bash
npm install
npm run dev
```

Build the production static site:

```bash
npm run build
```

This generates static assets inside `dist/`.

## Adding More Games

1. **Add the Game Icon**: Place a square PNG icon inside `public/games/` (for example, `public/games/my-new-game.png`), which will be served at `/games/my-new-game.png`.
2. **Upload the APK to GitHub Releases**:
   - Open your game's GitHub repository and go to **Releases → Draft a new release**.
   - Create a version tag (for example, `v1.0.0`).
   - Attach your signed `.apk` file (for example, `my-new-game-v1.0.0.apk`) and publish the release.
   - Copy the direct asset download URL in this format:
     `https://github.com/<owner>/<repo>/releases/download/<tag>/<file>.apk`
3. **Update `src/data/games.json`**: Append a new entry to the JSON array:

```json
{
  "id": "my-new-game",
  "name": "My New Game",
  "tagline": "A short one-line hook.",
  "shortDescription": "Concise 1-2 sentence description shown on store cards.",
  "fullDescription": [
    "First paragraph shown on the game details page.",
    "Second paragraph shown on the game details page."
  ],
  "genre": "Puzzle",
  "version": "1.0.0",
  "fileSize": "42.0 MB",
  "packageName": "com.mannugames.mynewgame",
  "minAndroid": "Android 8.0+",
  "updatedAt": "December 2026",
  "icon": "/games/my-new-game.png",
  "banner": "/src/assets/images/my_new_game_banner.jpg",
  "apkUrl": "https://github.com/<owner>/<repo>/releases/download/v1.0.0/my-new-game-v1.0.0.apk",
  "apkFileName": "my-new-game-v1.0.0.apk",
  "featured": false,
  "highlights": [
    "Key feature one",
    "Key feature two"
  ],
  "releaseNotes": "Initial Android release.",
  "accentColor": "#2563EB"
}
```

## Deploying to Netlify

This project includes `netlify.toml` and `public/_redirects` preconfigured for Vite static builds and SPA routing (`/games/<id>`, `/about`, `/contact`, `/privacy`).

### Option 1: Git Integration (Recommended)

1. Push this project to a GitHub, GitLab, or Bitbucket repository.
2. Open [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
3. Select your repository. Netlify automatically reads `netlify.toml`:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Click **Deploy site**. Every future `git push` automatically rebuilds and publishes Mannu Games.

### Option 2: Netlify CLI

```bash
npm install
npx netlify-cli login
npm run deploy:netlify
```

### Option 3: Drag & Drop (Netlify Drop)

1. Run `npm run build` locally to generate the `dist/` folder.
2. Drag the `dist/` folder directly onto [app.netlify.com/drop](https://app.netlify.com/drop).

