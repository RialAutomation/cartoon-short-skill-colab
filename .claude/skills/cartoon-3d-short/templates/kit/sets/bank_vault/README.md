# BANK VAULT kit (Bank Vault Short, 2026-11-16) - one evolving room, REALISTIC WORLD textures
Source build: videos/Bank_Vault/ (Scene.tsx shows every piece animated). Needs bank.ts helpers (pbr, rbox, ...) from the Bank Job build.
| piece | in vault.ts | how to use |
|---|---|---|
| Bedroom (bed + hinged mattress + quilt + stash, nightstand lamp, night window, wainscot) | `S.bedroom`, `S.mattress` (rotation.x lifts the head end), `S.stash` | sink it away with `S.bedroom.position.y` for a room change |
| Basement shell (concrete, brick wall, joists, bulbs, workbench, crates, open door + stairs) | `S.basement`, `S.bulbs` | always-on room |
| Steel lockbox + padlock + saw-able front panel | `S.lockbox`, `S.lid`, `S.shackle`, `S.flap`, `S.cutLine` | lid.rotation.x, flap.rotation.x |
| Hand truck (dolly) | `S.dolly` (rotation order YXZ: x = tilt back) | box sits at local (0, 0.07, 0.36) |
| Floor bolts + flanges | `S.bolts[i]` (y 0.3 -> 0 while spinning) | |
| Vault wall + layered steel door (steel / carbide chips / copper / steel) with STAIRCASE CUTAWAY | `S.wall`, `S.door`, `S.clipX[i].constant` = keep x < c per layer [inner, copper, chips, outer] | `S.copperGlow`, `S.frontHeat` heat rings; `S.chipGlint` sparkle |
| Dial, handle, glass relocker + wires + 6 spring bolts, brass time lock (9:00), wall clock | `S.dial`, `S.handle`, `S.glass`, `S.crack`, `S.springBolts`, `S.timeLock`, `S.wallClock` | |
| Round bank vault door (spoked wheel, bolt ring) | `S.roundDoor`, `S.roundWheel`, `S.roundBolts` | |
| Hand tools (3D, origin = grip, +z = aim) | `makeDrill`, `makeHacksaw`, `makeTorch` (blue flame) | place at the card's hand world point (Scene `place()` + `hands`) |
Cast additions (cast/toon.ts): Outfit `mask` (domino mask), `stripes` (pajamas), `hatOnHair: { kind: "beanie" }`.
