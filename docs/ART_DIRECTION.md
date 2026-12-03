# Echoes of the Arcane visual style reference

## Direction

Dark fantasy storybook, readable at phone size. The art combines hand-painted character portraits and environmental paintings with a restrained interface: charcoal and ink backgrounds, warm parchment text, amber focus accents, teal restoration/success states, and violet necromancy accents. Use original Echoes of the Arcane names and imagery. The Ashen Crossing map uses a wide painted world scene with the stone bridge and boulders painted into the landscape; do not add floating labels or oversized CSS obstacles over it. Enemy and minion art should be transparent cutouts with strong silhouettes and the same painted storybook finish.

## Story premise

The ancient Veil once separated the living world from the quiet beyond. It shattered in an event remembered as the Veilfall. Wizards believe its boundary must be repaired; Necromancers believe it must be remade so the dead are no longer bound to it. The player is a Wayfarer, crossing contested regions to uncover who broke the Veil and why. Keep story text short and deliver it in small Chronicle cards, regional introductions, boss-clear moments, and encounter flavor rather than long exposition.

## Added assets

- `assets/game/ashen-crossing-map-v2.png`: wide Ashen Crossing map art with integrated stream crossing and stone bridge.
- `assets/game/summoned-retinue.png`: transparent skeleton and wisp group used when Necromancer summons are active.
- `assets/game/enemies.png`: transparent enemy sprite sheet; crop each quadrant to show the matching enemy rather than stretching the full sheet.

## UI tokens

- Background: near-black charcoal (`#0E1118`) with deep blue-gray panels.
- Primary accent: ember gold (`#F0AB3D`).
- Wizard accent: glacial blue (`#79B8E8`).
- Necromancer accent: spectral violet (`#B18AE5`).
- Success/healing: muted teal (`#55C7A8`).
- Text: warm parchment (`#F2E9D2`) with cool-gray secondary text.
- Corners are rounded, borders subtle, glows restrained; use icon-first cards and short labels.

## Asset reuse and current gaps

`assets/game` contains wizard and necromancer portraits, one enemy sprite sheet, two map paintings, and merchant art ported from the Swift prototype. Regions 3–6 reuse those map masters with palette overlays; they do not yet have unique map paintings. Gear and skills use designed icon/glyph treatments rather than individual illustrated objects. `assets/audio` contains the ambient loop and seven short effects reused from the Swift prototype; the client starts ambient audio after play begins and exposes an audio toggle. New assets should match the palette and storybook finish, and should be checked on both a 390 px phone viewport and a wide browser viewport.
