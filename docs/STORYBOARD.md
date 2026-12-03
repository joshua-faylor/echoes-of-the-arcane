# Echoes of the Arcane storyboard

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
```

## Main screens

1. **Welcome:** dark illustrated title, class selection for guest mode, Enter Campaign, and optional hosted account sign-up/sign-in/reset flow.
2. **Character creation:** name and Wizard/Necromancer presentation art. Hosted creation atomically creates both class-progress records and starter loadouts.
3. **Home / base:** character art, active class/level/XP, shared wallet, next boss objective, and prominent Explore action. Desktop navigation sits across the top; mobile navigation sits at the bottom and opens Shop, Gear, Home, and Explore. The profile icon opens settings and returns to the previously open screen; sound toggle controls ambient music.
4. **Shop:** merchant illustration, four rotating gear offers, rarity/stat cards, four-hour stock timer, bought state, and currency/inventory limit feedback.
5. **Armory:** class portrait in the center, six gear slots around it, loadout chips, Gear/Skills tabs, filters, pack grid, and detail panel. Item/spell details show stats before offering equip/upgrade/sell or assign actions.
6. **Explore:** oversized region map with a centered moving character, encounter art, touch joystick plus web WASD/arrow controls, region rail, field guide, and a confirmed Home action. Movement is currently bounded only by the region edges; visible rocks and rivers are decorative. The closest encounter panel opens automatically when the player gets near an enemy, and map markers remain tappable.
7. **Battle:** player and enemy art, visible enemy intent, player health/mana, equipped skills, target selection, a color-separated combat log with paced turn feedback, and warned retreat action. Results appear before leaving battle; region-boss victories identify the newly opened trail.
8. **Profile:** rename, sign out, permanent account deletion confirmation, local/hosted save state, and a Back control that returns to the prior screen.

## Presentation route

The Veilfall chronicle explains the conflict: Wizards want to mend the shattered boundary between life and death, while Necromancers want to remake it. The player is a Wayfarer crossing the frontier to learn what caused the break. Start guest mode for immediate hands-on play, then create/inspect a build, open the map, walk to the first normal encounter, fight manually, claim rewards, buy or equip gear, switch class at base, and compare the separate class progress. Hosted sign-in demonstrates cross-session persistence after configuration.
