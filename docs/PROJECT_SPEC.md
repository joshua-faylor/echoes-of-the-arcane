# Echoes of the Arcane — Project 2 Option 2 Specification

**Student:** Josh Faylor  
**Course:** Mobile Platform Development  
**Status:** Playable Expo prototype deployed to GitHub Pages; Supabase schema, Auth redirect configuration, and `game-api` Edge Function are deployed. Authenticated save/restore still needs a user-owned email confirmation test.

## Problem

Mobile RPG players want character growth that feels active in a short session and rewarding over a longer one. Idle games can leave players waiting without making many decisions. Echoes of the Arcane focuses on exploration and player-chosen turns, while placing that solo journey inside a larger Wizard-versus-Necromancer conflict.

## Users

- Mobile RPG players who enjoy leveling, gear, and build choices.
- Players who want to play for a few minutes or continue through a longer session.
- Players who like a personal campaign that hints at a larger community war.

## Product and MVP

Echoes of the Arcane is a responsive solo RPG for mobile and web. A player creates an account or starts a local guest save, chooses a Wizard or Necromancer, and explores six connected regions. Each region has five normal encounters, an elite, and a boss (35 encounters total). The player approaches a visible encounter, chooses whether to fight, then picks a skill and target each turn. Battles resolve through the local demo engine in guest mode or a trusted Supabase Edge Function for signed-in mode.

Players earn class XP, skill XP, currency, upgrade materials, and gear. Gear, skills, loadouts, map progress, and boss gates are class-specific; currency and upgrade material are shared across the two class profiles. Boss defeat unlocks that class's next region. Guilds, faction-war events, and real-time multiplayer remain future work and are not shown as active navigation.

## Meaningful domain data and CRUD

| Entity | Create | Read | Update | Delete |
|---|---|---|---|---|
| Account / character | Email sign-up; one character per account | Session and saved character | Character name/avatar presentation; class switch at base | Permanently delete account and linked game data |
| Saved loadout | Create up to three per class | View skills and gear by class | Rename, select skills/gear, clear, activate | Delete inactive loadout; slots compact |
| Gear inventory | Earn drops or buy stock | Browse/filter details | Equip, upgrade | Sell only after removal from every saved loadout |
| Progression | Game rewards create/update progression | Read class level, unlocked skills, regions, battle state | Trusted battle and economy operations | Account deletion removes records |

The core demo route is sign up → create character → Home → edit loadout → explore → win battle → inspect/spend/equip rewards → sign out/in and confirm server save restoration. The guest route exercises the same screens and core rules with device-local persistence.

## Hosting and stack

- **Mobile/web client:** React Native 0.88, Expo SDK 58, Expo Router, TypeScript. The existing iOS SwiftUI/MVVM app remains a separate project.
- **Backend/data/auth:** Supabase Auth, Postgres, RLS, database transaction function, and TypeScript Edge Function.
- **Web host:** GitHub Pages static export (`dist/`) from the `main` branch using GitHub Actions.
- **Game API:** `https://jtxauykrymuwonpousth.supabase.co/functions/v1/game-api`.
- **Configuration:** `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`; the public anon/publishable key is client-safe under RLS. Never expose a service-role key.

## Acceptance checks

1. Guest can enter a Wizard or Necromancer campaign; refresh/reopen restores the local save.
2. Character has two independent class records, with only its selected class receiving starter equipment.
3. Home, Shop, Gear/Skills, Profile, and Explore are reachable; desktop navigation is across the top, mobile navigation along the bottom, and Explore hides global navigation.
4. Movement is bounded only by each map's outer edges; decorative boulders and water do not block movement. The nearest encounter panel opens automatically within interaction range; markers and Field Guide entries remain tappable. The campaign includes 35 encounters across region selection.
5. Normal/elite encounters offer an optional Quick Victory only when eligible; bosses require manual combat.
6. Battle actions validate skill/mana/cooldown/target; minions, enemies, statuses, health, and rewards resolve; defeat and retreat behave as specified.
7. Gear purchase/equip/upgrade/sell and loadout add/rename/clear/activate/delete update saved state and enforce eligibility.
8. Hosted account route restores state after sign out/in; owner isolation and server-side reward authority are enforced by Supabase (authenticated save/restore remains to be accepted with a user-owned account).
9. Lint, typecheck, and static web export pass; repeat authenticated acceptance on the deployed URL and native iPhone before public use.
