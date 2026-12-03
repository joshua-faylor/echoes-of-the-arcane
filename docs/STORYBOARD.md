# Veilfront storyboard

```mermaid
flowchart TD
    A[Welcome / guest or account] --> B[Character creation]
    A --> C[Sign in / reset email]
    C --> D[Home / base]
    B --> D
    D --> E[Shop]
    D --> F[Armory: gear or skills]
    D --> G[Explore: large scrolling region]
    F --> H[Inspect piece or spell]
    H --> F
    G --> I[Choose an encounter]
    I -->|walk closer| J[Preview and fight / quick victory]
    I -->|too far| G
    J --> K[Battle: choose action, target, repeat]
    K --> L[Rewards or defeat]
    L --> G
    D --> M[Profile: edit, sign out, delete]
    D --> N[Guild: Coming Later]
```

## Main screens

1. **Welcome:** dark illustrated title, class selection for guest mode, Enter Campaign, and optional hosted account sign-up/sign-in/reset flow.
2. **Character creation:** name and Wizard/Necromancer presentation art. Hosted creation atomically creates both class-progress records and starter loadouts.
3. **Home / base:** character art, active class/level/XP, shared wallet, next boss objective, and prominent Explore action. Bottom navigation opens Shop, Gear, Home, Guild, and Explore. The profile icon opens settings; sound toggle controls ambient music.
4. **Shop:** merchant illustration, four rotating gear offers, rarity/stat cards, four-hour stock timer, bought state, and currency/inventory limit feedback.
5. **Armory:** class portrait in the center, six gear slots around it, loadout chips, Gear/Skills tabs, filters, pack grid, and detail panel. Item/spell details show stats before offering equip/upgrade/sell or assign actions.
6. **Explore:** five-screen-sized map with bounded camera, character portrait, encounter markers, obstacles, river and bridge, D-pad movement, region rail, field guide, encounter preview, and Sanctuary return.
7. **Battle:** enemy art/health/telegraphed action, player health/mana, equipped skills, enemy target selection, combat log, brief resolution feedback, and warned retreat action. Defeat returns to Home; nonlethal retreat returns to the map.
8. **Profile:** rename, sign out, permanent account deletion confirmation, local/hosted save state, and class/account summary.
9. **Guild placeholder:** clearly marked Coming Later; no fake multiplayer actions.

## Presentation route

Start guest mode for immediate hands-on play, then create/inspect a build, open the map, walk to the first normal encounter, fight manually, claim rewards, buy or equip gear, switch class at base, and compare the separate class progress. Hosted sign-in demonstrates cross-session persistence after configuration.
