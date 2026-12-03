# AI planning stress-test notes

These notes preserve the planning work done with Matt Pocock's `grill-me-docs` and `to-spec` approaches. They are part of the Option 2 rigor evidence and explain how a loose concept became an implementation contract.

## Before the review

The early concept described an idle RPG with a Wizard/Necromancer faction war, guilds, flexible solo grinding, connected regions, class switching, and a possible automated multiplayer event. It did not define turn sequencing, save authority, class-specific data ownership, battle interruption, inventory edge cases, or a demonstrable CRUD path.

## Grill-me-docs: questions that closed material gaps

The plan was stress-tested through sequential questions and decisions. The review established:

- Turn-based action selection; Necromancer minions attack after their summon turn.
- Per-class skill/loadout/gear/health/region progression, with shared currency/material.
- Six slots, three loadouts per class, a 500-item inventory cap and 450 warning.
- Loadout and gear CRUD rules, including preventing sale while an item is referenced by any saved build.
- Boss gate behavior per class; optional paths cannot skip the boss; six-region slice remains playable after the final boss.
- Retreat costs 10% maximum health rounded up; lethal retreat becomes defeat. Sanctuary heals the active class and resets its exploration route.
- Quick Victory conditions and rewards; enemy action counts, patterns, telegraphs, status stacking, and target rules.
- Authenticated save restoration, local guest mode for hands-on play, and profile/account deletion.

## To-spec: resulting implementation seams

The final contracts use three observable seams:

1. The full authenticated app-to-backend demo route.
2. Backend validation and atomic persistence of battle/economy updates.
3. Account-isolation checks proving one user cannot inspect or modify another user's data.

The backend choice was made concrete: Supabase Auth/Postgres/RLS, a TypeScript Edge Function for command validation and battle resolution, and a database transaction for atomic save/projection/ledger writes. The client never submits authoritative reward amounts.

## Before → after

| Before | After |
|---|---|
| “Open world” | Connected explorable regions with a map camera, outer world bounds, and per-class boss gates. Decorative terrain collision was disabled after playtesting exposed incorrect barriers. |
| “Improve a character” | Separate class records, skill unlock/XP, gear inventory, loadout CRUD, and shared wallet. |
| “Some multiplayer battle later” | Multiplayer war/guilds are explicit future scope; the solo slice is the deliverable. |
| “Save progress online” | Supabase JSONB aggregate, relational projections, owner RLS, optimistic version, Edge Function, atomic transaction. |
| “Make it demoable” | Local guest play works without setup; the public Pages URL is deployed; hosted accounts require configured public variables and Auth redirects. |

## Current limits and follow-up

The current implementation is a playable class/demo slice, not yet a verified public production release. The GitHub repository, Pages deployment, Supabase migration, and `game-api` function are deployed. Cross-account isolation and live account recovery must be checked with two user-controlled accounts. Regions 3–6 currently reuse two existing map paintings with different palettes; unique region art and bespoke item/spell illustrations remain future art work. Audio files are included and playback is wired, but listening review and device playtesting are still needed. Combat tuning and session interruption behavior require device playtesting. See `QA_RESULTS.md` for the checks completed so far.
