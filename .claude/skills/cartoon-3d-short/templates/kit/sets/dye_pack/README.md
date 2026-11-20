# DYE PACK kit (2026-11-18) - bank security explainer pieces, warm storybook look (Teleport Heist renderer)
Source build: videos/Dye_Pack/ (Scene.tsx shows every piece animated). File: `dye.ts` (needs world.ts helpers V, std, mesh, roundedBox, glow, signTex, rnd).
| piece | how to use |
|---|---|
| `dyeTex()` | $20 bill (+ red-stained), paper edge, $2000 band, PCB, navy canvas, leather |
| `makeStack(T, "dye" \| "gps")` | banded $20 stack: real top/bottom bills, cut-out middle, thin pouch with BATTERY, RADIO board + antenna + LED, DYE packet (or the GPS chip + blue light). `explode(e, lift, split)` pulls it apart; `setGlow(part, k)` = glow-when-named (bills / middle / pack / battery / radio / dye / chip, one at a time); `xray(k)`; `led(k)`; `stain(on)`; scale the group 8x for macro shots |
| `makePlainStacks(T, n)` | instanced banded $20 stacks (`set(i, pos, quat, scale)`, `stain`) |
| `makeDrawer()` | wood cash drawer with the MAGNETIC PLATE (steel, brass rim); `setGlow(k)`; `plate` = the stack spot |
| `makeDoorframe(w, h)` | wood-and-brass doorframe; `setSee(k)` turns the left jamb see-through, `setTx(k, lamp)` lights the hidden TRANSMITTER |
| `makeRings(n, col)` | soft gold signal / listening rings: `tick(t, t0, k, rMax, period, life, cam)` |
| `makeBankerLamp()` | green-glass banker's lamp (warm bulb + glow) |
| `makeNavyDuffel(T)` | navy canvas duffel, leather handles, cash inside; `setHot(k)` glows orange-hot |
| `makeBagInside(T)` | INSIDE THE BAG macro world: warm tan quilted lining, zip slit of light, giant stacks, warm key + fill + rim (Wishing Well cozy) |
| `makeDash()` | police dashboard + tracking map screen: `setDot(u, blink)` |
| `makeSmoke(n)` | VOLUMETRIC smoke: shaded lobe-built billow sprites (4 variants), analytic emitters (`Emitter`: at(tb), dir, speed, spread, rate, life, size, col, op, rise, drag, vel = carried along by a moving car); never covers a face (face cull) |
| `makeDrops(n)` | dye jets: thin stretched droplets on ballistic arcs |
| `splatTex()` | red dye splatter for the inside of car glass (clone the glass meshes with it; windshield lighter so the face reads) |
| `makeMitten()` | 3D black mitten hand + stick arm for close-ups (holding a stack by its end) |
Moves in Scene.tsx: car pose as a pure function of t (`carAt`) + car-local cameras (`CL`/`CLs`), REWIND (evaluate the shot + smoke at a mirrored time), glow-when-named timing (`win`). Stills: stills/.
