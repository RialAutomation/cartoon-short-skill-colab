# SET #5: BANK INSIDE (APPROVED by the user 2026-11-10 11:59 PT)

A warm small-town branch, 11 x 5.6 m (`loadBank(url, env, { name: "FIRST TOWN BANK" })`):
- Teller counter: rounded wood front with panels, cream stone top, glass partitions in brass frames, 3 numbered
  teller windows with open slots + brass deal trays; a back counter for the tellers
- Round steel vault door in the back wall, open a crack: bolts, spoked wheel, hinges, a warm glow + gold bars inside
- A row of 3 padded green lobby chairs in front of the vault (`seatY` = cushion height for a seated card), a lobby
  corner with 2 armchairs + a round brochure table, a deposit-slip stand, brass rope stanchions guiding the queue
- Light marble floor with an inlaid FTB medallion, a burgundy runner from the doors, wood panelling with a brass rail,
  cream walls, a coffered ceiling with warm recessed lights, the FIRST TOWN BANK sign, a brass clock, a dome security
  camera in the back corner, glass double doors (one open) with daylight outside (sky, clouds, a street of shops)
- `bk.setCutaway(true)` hides the ceiling + the outside panel for the high whole-room view (`bk.views.wide`)

## Use
```ts
import { loadBank } from ".../templates/kit/sets/bank/bank";
const bk = await loadBank((f) => staticFile(f), envMap); scene.add(bk.root);
// spots: teller (behind window 2) / customer / sitting (lobby chair; FrontOpts.seat = (bk.seatY - 0.06) / (SU * scale),
// uPull 0.15) / note (paper on the counter, for a hand); cameras: bk.views.eye / bk.views.wide
```
Test scene: `kit/test/src/Bank.tsx` (`COMP=Bank VIEW=eye|wide node scripts/stills.mjs out_ 0 1` from `kit/test/`).

## Library files (Quaternius, CC0)
| file | use |
|---|---|
| interior_furniture/quaternius_house_interior/Houseplant_1, Houseplant_3, Houseplant_4 | plants |
The library has no bank pieces: counter, glass partitions, teller windows, vault door, lobby chairs, armchairs,
brochure table, slip stand, stanchions + ropes, runner, floor medallion, sign, clock, security camera, glass doors,
outside panel and the room shell are hand-built (rounded, brass + wood + stone, natural tones).

## When a video uses it (approval notes, 2026-11-10)
- A seated character must sit IN the chair: in the eye-level still the seated man reads as floating in front of the
  chairs (the wide is fine). Put the card a little deeper (into the seat) with a larger `uPull`, or frame from higher.
- Ceiling: a thin strip only.
- The glass entrance doors with daylight must be in frame for a police-entry shot (they are in the right wall, x = 5.5).
