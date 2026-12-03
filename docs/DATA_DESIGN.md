# Echoes of the Arcane data design

## Ownership and authority

Supabase Auth owns account identity. One authenticated account has one character. The client stores public catalog definitions and local guest saves in AsyncStorage. Hosted player state is an authoritative JSONB aggregate (`game_saves.state`) with a version number; the same transaction projects important fields into relational tables for RLS, inspection, and future reporting.

The Edge Function validates the signed-in user and game command, resolves combat/rewards, then calls `commit_game_save` with the expected save version. The database function updates aggregate and projections, writes new economy-ledger entries, and persists battle state atomically. The service-role key remains server-side. Guest mode is intentionally local and is not cross-device or tamper-resistant.

## ER diagram

```mermaid
erDiagram
    AUTH_USER ||--|| GAME_SAVE : owns
    AUTH_USER ||--|| PLAYER_CHARACTER : projects
    AUTH_USER ||--|{ CHARACTER_CLASS : projects
    AUTH_USER ||--o{ ECONOMY_LEDGER : records
    CHARACTER_CLASS ||--|{ LOADOUT : owns
    CHARACTER_CLASS ||--o{ GEAR_INVENTORY : owns
    CHARACTER_CLASS ||--o{ SKILL_PROGRESS : unlocks
    CHARACTER_CLASS ||--o{ REGION_PROGRESS : explores
    AUTH_USER ||--o| ACTIVE_BATTLE : has
    LOADOUT }o--o{ GEAR_INVENTORY : equips_by_slot
    LOADOUT }o--o{ SKILL_PROGRESS : selects
    REGION_PROGRESS }o--|| REGION_DEFINITION : tracks
```

## Persistent records

| Record | Important fields / rules |
|---|---|
| `auth.users` | Supabase-managed email/password identity and session. Auth Admin deletes account; FKs cascade. |
| `game_saves` | `user_id` PK/FK, complete JSONB `state`, optimistic `version`, create/update timestamps. One aggregate per account. |
| `player_characters` | Name, avatar presentation, active class, shared currency and upgrade-material balance. |
| `character_classes` | One row per class; level/XP, current/max health, base stats, active loadout ID, last region, normalized map x/y, per-encounter defeat timestamps. |
| `loadouts` | Per class, max three, compact position 1–3, nullable custom name, skill IDs, equipped item IDs by slot. Active reference is held on class state. |
| `gear_inventory` | Separate copy per item: UUID, definition ID, level, rarity, acquired time, upgrade count; max 500 per class. |
| `skill_progress` | Only unlocked skills are recorded; class-specific level and XP. |
| `region_progress` | Per-class region number, unlocked, visited, boss defeated. Boss gates are class-specific. |
| `active_battles` | At most one active battle per account; class, encounter, start time, battle JSON. Cold start is currently cleared by client policy without penalty. |
| `economy_ledger` | Append-only currency/material changes, action kind, class, note, original entry. Idempotent ledger insert by UUID. |

## Static catalog data

Region, encounter, enemy, skill, and gear definitions are authored code in `src/content` and mirrored into `supabase/functions/_shared/expandedContent.ts`. There are six regions, 35 encounters, 25 skills, and 42 gear definitions. Catalog rows are not directly editable by players.

## CRUD and constraints

- Owner scoping uses authenticated `user_id`; RLS limits reads and denies client writes on authoritative save/projection/ledger tables.
- Character initialization creates one character, both class profiles, a starter loadout per class, one starter skill per class, and one selected-class starter gear kit in one trusted operation.
- Loadout deletion removes that loadout only; owned gear remains. A gear item referenced from any saved loadout cannot be sold. An item may be referenced by multiple loadouts.
- Inventory cap is enforced in the game API. At 450/500, show a warning; at 500, grant non-gear rewards, skip drops, and block purchases.
- Currency and upgrade material are shared by both classes. Gear, skills, XP, health, regional progression, and encounter cooldowns are class-specific.
- Normal enemies respawn after one minute, elites after five minutes, and each class defeats each region boss once. This first prototype uses fixed catalog values; tune balance after playtesting.
