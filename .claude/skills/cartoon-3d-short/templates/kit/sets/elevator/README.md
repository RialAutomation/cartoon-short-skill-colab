# Elevator kit (Elevator Fall, 2026-11-15)
`elev.ts` - all hand-built, rounded, no scenery outlines. Example use: videos/Elevator_Fall/src/Scene.tsx.
| piece | how to use |
|---|---|
| `makeModernCar(env)` | modern office elevator car (brushed steel, wood panels, warm mirror, handrails, button panel, `display.set(n, arrow)` floor display, downlights + 2 point lights). Group origin = floor centre; `front` = closed doors (hide when filming through the cut-away), `cutFront` = cut-away edge, `hitch[]` cable points, `jaws.L/R` safety-brake jaws (move along z to clamp), `govArm` governor linkage point. |
| `makeShaft(env, old?)` | shaft cut-away (open front): concrete (or 1945 brick) walls with hazard sills + stencilled floor numbers, 2 T guide rails, counterweight `cw`, pit buffers, MACHINE ROOM on top (`mroom`: hoist motor, grooved `sheave`, SPEED GOVERNOR `gov` with flyweights `flyL/flyR` + trip arm `govArm`, `govRope` up/down). |
| `Cable` | braided steel cable: `taut(a, b)`, `snapped(a, len, k, dir, seed)` = whipping loose end; `mat.emissiveIntensity` = count glow, opacity = ghost. |
| `makeDecoCar(env)` | 1945 Art Deco car (walnut + brass inlays, red carpet, brass rails, deco ceiling light, dial floor indicator `needle`, brass `lever`, accordion gate `setGate(0..1)`, `crumple(0..1)` after a crash). |
| `makeESB(env)` | Empire State Building massing at real size (metres): podium, setbacks, side wings, mast, spire. |
| `makeCity(env)` | 1940s Manhattan grid: brick/stone blocks with window rows, cornices, stepped tops, wooden WATER TOWERS (`makeWaterTower`). Use with warm fog (THREE.Fog #d9cdb8). |
| `makeB25(env)` | WWII twin-engine bomber (olive drab over grey, glass nose, twin tail fins, `props[]` to spin); nose = +z; no markings. |
| `glowTex` / `puffTex` | fireball / smoke / dust sprite textures. |
Free-fall float move (Scene.tsx): AliveActor `mode:"fall"`, `air:0.75`, `lift` 0.3-0.5, `flail(t, seed)` arms out at shoulder height, faces cycling `cyc(t, ["shock","alarm","pained"], 0.4)`.
Outfits: office worker (light-blue shirt + dark tie + grey slacks), navy blazer (FEMALE), white shirt + red tie (SECOND), 1940s elevator operator (FEMALE: maroon jacket, brass buttons, maroon cap ON the hair, maroon skirt), 1940s firefighter (dark coat, gold trim, black helmet ON the hair). See the `A = {...}` block in Scene.tsx.
