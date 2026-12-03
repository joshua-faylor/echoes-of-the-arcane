# Veilfront

Veilfront is a mobile-first fantasy RPG built with React Native, Expo Router, and TypeScript. It is also exported as a static web demo for GitHub Pages. Players explore six connected regions, choose encounters, resolve turn-based battles, build Wizard or Necromancer loadouts, acquire and upgrade gear, and progress toward each class's regional boss.

The Expo app is a separate frontend. The existing SwiftUI/MVVM project remains in `../WizardWarPrototype` and is not changed by this Expo project.

## Demo and repository

- GitHub repository target: https://github.com/joshua-faylor/veilfront-expo (creation and source publication are pending)
- GitHub Pages target: https://joshua-faylor.github.io/veilfront-expo/ (deployment is pending the repository and Actions run)
- Supabase project: `https://jtxauykrymuwonpousth.supabase.co`; the app's hosted account flow calls the `game-api` Edge Function. The new migration/function in this repo must be deployed before treating this expanded build as live.

Guest mode works without backend configuration and saves only in that browser/device. Hosted sign-in, account sync, password reset, and account deletion require the two Expo public configuration values below. The connected project currently requires email confirmation, so add the public Pages URL to Supabase Auth's Site URL/redirect allow-list before testing account creation from Pages.

## Run locally

Requirements: Node.js 22 or newer, npm, and Expo Go or a simulator for native testing.

```sh
cp .env.example .env.local
# Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY for hosted accounts.
npm ci
npm run web       # browser at the URL printed by Expo
npm run ios       # open/run in an iOS simulator
npx expo start    # show QR code for Expo Go / start native development
```

Use the sample placeholders for offline guest mode. To connect hosted accounts locally, set:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

The publishable/anon key is designed for client use and is constrained by authentication and RLS. Never use a Supabase secret/service-role key in the app, a public repository, or a Pages build.

## Supabase deployment

The project includes the database migration and `game-api` Edge Function source under `supabase/`. These files describe the intended trusted backend, but have not been deployed as part of this local build.

```sh
supabase login
supabase link --project-ref jtxauykrymuwonpousth
supabase db push
supabase functions deploy game-api
```

The Edge Function validates the signed-in account and resolves game commands. Its service role remains server-side. Before enabling real accounts, verify the project's email confirmation templates and redirect allow-list, database RLS, function secrets, and account-deletion path.

## GitHub Pages

The workflow at `.github/workflows/pages.yml` exports the web build on pushes to `main`. In repository settings, enable Pages with **GitHub Actions** as the source. For hosted account support, add `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` as GitHub Actions repository secrets, and allow `https://joshua-faylor.github.io/veilfront-expo/` in Supabase Auth redirect settings. Pages without those values still runs the local guest demo.

Expo static export base path is configured as `/veilfront-expo`. If the repository name changes, update `expo.experiments.baseUrl` in `app.json` and the workflow links in this README.

## Game content

- 6 regions; 35 total encounters (normal, elite, and boss encounters).
- 25 skills across both classes (9 original and 16 added), unlocked through progression.
- 42 gear definitions (18 original and 24 added), with four rarities and class-specific effects on selected top-tier pieces.
- Up to 500 gear copies per class. Gear, skills, loadouts, map progress, and boss gates are class-specific; currency and upgrade material are shared.
- Bosses remain manual fights. Normal/elite Quick Victory requires at least twice the encounter's recommended Combat Power.

## Architecture and documentation

- `src/app`: Expo Router application screens.
- `src/lib`: MVVM-inspired state/context, Supabase client, types, and local guest game engine.
- `src/content`: catalogs used by the client; mirrored under `supabase/functions/_shared` for trusted server resolution.
- `supabase/functions/game-api`: authoritative backend action handler.
- `supabase/migrations`: Postgres schema, RLS, and atomic game-save transaction.
- `assets/game`: shared illustrations from the original Swift prototype.
- `docs`: concise assignment spec, storyboard, data design, AI review notes, setup guide, and art direction.

## Verification

```sh
npm run typecheck
npm run lint
npm run export:web
```

These commands passed locally. The web export is built to `dist/`. The browser guest flow and a manual Necromancer battle were walked through locally; see [QA results](docs/QA_RESULTS.md) for what has and has not been verified. Native iPhone acceptance, the authenticated Supabase flow, and public Pages deployment still need to be completed before calling this a public release.
