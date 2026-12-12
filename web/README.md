# Feather Quest (web)

Browser version of Feather Quest, built with TypeScript, Vite, and Phaser. It replaces the Godot C# prototype (tagged `godot-csharp-prototype`) so it can run on Vercel and on a phone's home screen.

## Layout

```
src/core/       Engine-agnostic logic (no Phaser imports). Ported from the C# Core project.
  models/       Enums, bird data, WorldContext, SpawnModifier, Vector2Simple
  logic/        FocusCalculator (sway, photo quality), SpawnRuleEngine
  services/     BirdLoader (JSON -> bird definitions)
src/game/       Phaser scenes (the view layer). Calls into core/.
src/main.ts     Phaser game config
public/         Static files: birds.json, manifest, icon
tests/          Vitest suites for core/ (ported from the C# NUnit tests)
```

Keep anything under `src/core/` free of Phaser or DOM imports. That boundary is what the original MVP plan was protecting.

## Commands

```
npm install
npm run dev       # local dev server, also reachable from a phone on the same Wi-Fi
npm test          # Vitest
npm run build     # type check + production build into dist/
npm run preview   # serve dist/ locally
```

## Deploying to Vercel

1. In Vercel, import the GitHub repo `lilfetz22/feather-quest`.
2. Set **Root Directory** to `web`. Vercel detects Vite, so the defaults are fine:
   - Build command: `npm run build`
   - Output directory: `dist`
3. Every push to `main` deploys to production. Pushes to other branches get preview URLs.

### Lockfile and the CVS mirror

Locally, npm uses the CVS JFrog mirror, and it records that mirror's URL in `package-lock.json` for new packages. Vercel can't reach JFrog, so the install fails with a 403. After adding or upgrading any dependency, run:

```
npm run lockfile:public
```

This rewrites the lockfile URLs to `registry.npmjs.org`. Local installs keep using JFrog, because npm substitutes your configured registry. Commit the lockfile after running it.

## Add to Home Screen (iPhone)

Open the production URL in Safari, tap Share, then **Add to Home Screen**. The app opens full-screen with its own icon. No Apple Developer membership is needed.

## Known gaps

- Icons are placeholder art. `public/apple-touch-icon.png` (180px) is what iOS uses on the home screen. `icon-192.png` and `icon-512.png` are for the manifest. `icon.svg` is the source.
- No offline support (no service worker). The app needs a connection to load.
- The Phaser bundle is about 1.4 MB (358 KB gzipped). Phaser is most of it.
