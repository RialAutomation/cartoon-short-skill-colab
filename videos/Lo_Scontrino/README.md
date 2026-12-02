# Lo scontrino – Ep. 1: Tua madre

Script: Claude Doc "Lo scontrino – Ep. 1: Tua madre" (Italian, ~1:50, second-person narrator).
User choices (2026-12-02): receipt + cartoon scenes (the camera follows the receipt and flies into each line's
memory), full length ~1:50, Italian voice-over and Italian receipt text, the user records the voice himself.

## Setup (fresh session)
```
cd videos/Lo_Scontrino && npm install
mkdir -p assets && cd assets
git clone --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Furniture-Bits-1.0.git
git clone --depth 1 https://github.com/KayKit-Game-Assets/KayKit-Restaurant-Bits-1.0.git
cd .. && SHOT=hook,receipt,giacca,panini node scripts/stills.mjs out/look/full_ 0
```
`public/furn` and `public/rest` are symlinks into those packs.

## Files
- `src/receipt.ts` – the hero prop: thermal-paper ribbon, Italian lines in DejaVu Sans Mono, curl at the loose end.
- `src/sets.ts` – entry hall (green front door, glowing slit under it at night, coat rail, lamp) + Mamma's kitchen.
- `src/Look.tsx` – look-test shots (`hook`, `receipt`, `giacca`, `panini`), cast staging, bloom.
- `src/cast/` – copy of the kit's recurring cast (FEMALE = Mamma, BOY kid = "tu" da bambino).

## Credits
- KayKit Furniture Bits 1.0 + Restaurant Bits 1.0 by Kay Lousberg (kaylousberg.com), CC0.
