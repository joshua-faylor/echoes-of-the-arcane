# Veilfront visual style reference

## Direction

Dark fantasy storybook, readable at phone size. The art combines hand-painted character portraits and environmental paintings with a restrained interface: charcoal and ink backgrounds, warm parchment text, amber focus accents, teal restoration/success states, and violet necromancy accents. Use original Veilfront names and imagery.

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
