# QA results

Last reviewed: 2026-12-03

## Verified in this project

- `npm run typecheck` passes.
- `npm run lint` passes.
- `npm run export:web` completes and emits the GitHub Pages base path `/echoes-of-the-arcane`.
- `git diff --check` passes.
- A local exported build was opened in a browser. Guest save restored the existing Wizard state; Home → Explore worked.
- On entering Ashen Crossing, the Ash Wisps preview and Begin battle action appeared automatically because the saved character was already within interaction range. This confirms proximity can open the encounter panel without clicking an enemy marker.
- Map movement code has no boulder, river, or bridge collision checks. Movement is limited by the outer map bounds; rocks, water, and the bridge in the painting remain decorative.
- An earlier local walkthrough covered guest onboarding, Home/Shop/Gear/Explore navigation, a shop purchase, gear/skill inspection and loadout changes, and one Necromancer battle with rewards. That was a focused manual walkthrough, not exhaustive button-by-button coverage.
- The public GitHub Pages demo and Supabase deployment are configured and described in the README. Verify the current published commit after deployment.

## Still needs acceptance testing

- Recheck the current published Pages build after this map update is deployed.
- Walk around the map on a phone-sized touch viewport and desktop keyboard controls; confirm the joystick and WASD/arrow inputs feel usable and outer bounds behave correctly.
- Verify the proximity panel changes to the nearest encounter as the player moves between enemy markers, and shows the intended far-away state outside interaction range.
- Run a full authenticated flow using an email account the student controls: sign up, confirm email, create/read/update character and loadouts, buy/equip/upgrade/sell gear, complete a battle, sign out/in, and confirm server state restoration.
- Test password reset, account deletion, and two-account isolation (RLS) with separate user-controlled accounts. Do not use production player data for isolation tests.
- Verify the native iPhone build and app lifecycle/audio behavior in Xcode or on a device if the instructor expects a phone-native demo. Pages is the quick browser demo, not an installed iOS package.
- Play through Wizard and Necromancer battles, all authored elite/boss patterns, retreat/defeat/respawn, status effects, shop rotation, inventory cap, and class switching.
- Rehearse the presentation on the device/browser and network that will be used in class.

## Scope and known limits

This is a course prototype, not a production release. Visual and combat balance need further playtesting; regions 3–6 reuse existing map paintings with palette changes. Guilds and the live faction war remain explicitly out of the class MVP. See [PROJECT_SPEC.md](PROJECT_SPEC.md) for acceptance scope and [README.md](../README.md) for setup and hosting.

## Previous tooling note

The default npm cache under the user's home directory has root-owned files, so Expo Doctor was previously run with a clean task-local cache; that run passed 20/20 checks. A prior audit reported moderate transitive dependency findings in the Expo toolchain. Recheck dependencies before any public production release; no forceful dependency update was applied.
