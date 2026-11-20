# SETS: DINER + CLASSROOM + kitchen dressing (Soldier's Meal, 2026-11-15)
Source in use: `videos/Soldiers_Meal/src/` (Scene.tsx shows every piece and move). File: `sets_sm.ts` (both sets + props).
Needs `../suburb/suburb.ts` (std, rbox, canvasTex) and `../../common/paint.ts`.

| piece | how to use (one line) | still |
|---|---|---|
| DINER (`makeDiner(env)`) | `D.g.position.x = 40`; window wall local x -4 (3 windows, daylight view), counter z -2.5, 6 red stools `D.stools`, booths at z 1.4 / -1.0, `register`, `plate`/`pancakes`, `note` (3D crayon note), `duffel` | |
| CLASSROOM (`makeClassroom(env)`) | `C.g.position.x = 80`; 3x3 desks + blue chairs (`desks`, kids sit at desk z + 0.48, seat 0.44), whiteboard ABC, alphabet banner, US flag corner, door (`door.rotation.y = -1.45*k` opens OUT into the bright hall), cubbies, bookshelf + globe | |
| Daylight window view (`dayView(key)`) | painted blue sky + lit clouds + leafy trees + houses; any window | |
| Coin jar FOR DAD (`makeCoinJar()`) | 3D on a counter; hide it while the 2D `coinJar` hand prop is used | |
| Kitchen dressing | `kidDrawing(0..2)`, `calendarDraw` (days crossed off), `card(...)` decal helper, photo of a cast member (`photoTex` in Scene.tsx) | |
| Crayon note / drawing | `drawNote` (THANK YOU + heart + flag + LILY), `drawDadPicture` | |
