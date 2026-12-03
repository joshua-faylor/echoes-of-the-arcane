# Echoes of the Arcane

Echoes of the Arcane is a responsive fantasy RPG built with React Native, Expo Router, and TypeScript. It is also exported as a static web game for GitHub Pages. Players explore six connected regions, choose encounters, resolve turn-based battles, build Wizard or Necromancer loadouts, acquire and upgrade gear, and progress toward each class's regional boss.

The Expo app is a separate frontend. The existing SwiftUI/MVVM project remains in `../WizardWarPrototype` and is not changed by this Expo project.

## Demo and repository

- GitHub repository: https://github.com/joshua-faylor/echoes-of-the-arcane (public)
- GitHub Pages demo: https://joshua-faylor.github.io/echoes-of-the-arcane/
- Supabase project: `https://jtxauykrymuwonpousth.supabase.co`; the app's hosted account flow calls the `game-api` Edge Function.

Guest mode saves and restores in that browser/device. Hosted sign-in, account sync, password reset, and account deletion use Supabase. Email confirmation is enabled; the Pages URL is configured as the Supabase Auth Site URL and redirect allow-list entry.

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

The migration has been applied to the Supabase project, and the `game-api` Edge Function has been updated from the expanded game source. The project contains the nine game tables, the `commit_game_save` transaction, and owner-scoped read policies. No player saves existed during the deployment check.

```sh
supabase login
supabase link --project-ref jtxauykrymuwonpousth
supabase db push
supabase functions deploy game-api
```

The Edge Function validates the signed-in account and resolves game commands. Its service role remains server-side. The Pages Auth URL and redirect are configured; email confirmation remains enabled. For a fresh environment, verify function secrets and test account deletion before real users depend on it.

## GitHub Pages

The workflow at `.github/workflows/pages.yml` exports the web build on pushes to `main`; GitHub Pages uses **GitHub Actions** as its source. The `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` Actions secrets have been configured for the hosted build. Supabase Auth must allow `https://joshua-faylor.github.io/echoes-of-the-arcane/` as its site/redirect URL before email-confirmation sign-in works from Pages. Pages without those values still runs the local guest demo.

Expo static export base path is configured as `/echoes-of-the-arcane`. Keep it aligned with the repository name and public Pages URL.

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

These commands passed locally. The web export is built to `dist/` and deployed at the GitHub Pages URL above. The browser guest flow, map movement, quick-victory outcome return, and a manual Necromancer battle have been walked through locally; see [QA results](docs/QA_RESULTS.md) for what has and has not been verified. Native iPhone acceptance, authenticated Supabase save/restore, account deletion, and two-account isolation still need verification before calling this a production release.
