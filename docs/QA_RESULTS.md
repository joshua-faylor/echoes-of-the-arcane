# Local QA results

Date: 2026-12-02  
Environment: local static Expo web export served in a desktop browser at a narrow mobile-sized viewport; guest save. This is not an iPhone simulator or live-backend test.

## Passed

- TypeScript strict typecheck: `npm run typecheck`.
- Expo lint: `npm run lint`.
- Static web export: `npm run export:web`.
- Expo dependency/config check: `npx expo-doctor` (20/20 checks passed after adding the required `expo-asset` peer dependency).
- Guest onboarding and persistent guest save creation.
- Home, Shop, Gear, and Explore navigation.
- Shop purchase reduces shared currency and marks the offer as purchased.
- Empty Gloves filter shows an empty state rather than an unusable choose button.
- Skill details can be inspected, selected into an empty loadout slot, and saved.
- Loadout create, custom rename, and delete flows.
- Explore shows encounter markers and a five-screen map; directional movement changes the saved map position and the encounter preview is available.
- Manual Necromancer encounter: summon resolves, minions begin attacking on a later turn, enemy response appears in the log, and victory grants XP, currency, material, a skill discovery, and a gear drop.

## Not verified yet

- Native iPhone simulator/device behavior, including audio playback and app lifecycle/resume.
- Wizard manual combat and each authored elite/boss sequence.
- Authenticated sign-up/sign-in/password reset, cross-device restoration, account deletion, and two-account RLS isolation.
- Deployment of the current migration and Edge Function to Supabase.
- GitHub Pages workflow and its published URL.
- Full automated end-to-end coverage of every screen and button. The local check was a focused interactive walkthrough, not exhaustive automated QA.

## Tooling note

The default npm cache under the user's home directory contains root-owned files (`EPERM`), so Expo Doctor was run with a clean task-local cache instead. `npm audit --omit=dev` currently reports 21 moderate dependency-path findings from the Expo toolchain's transitive `minimatch` dependency; npm reports no available fix. No broad or forceful dependency update was applied. Recheck this before public release.
