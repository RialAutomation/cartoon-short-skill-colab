# Casino Discount kit (2026-11-18) - videos/Casino_Discount
One line per piece (all in casino.ts unless noted):
- makeSalon(T): warm high-limit casino room - red/gold carpet, mahogany wainscot + burgundy damask, gold mirrors, sconces, marble columns, coffered ceiling, velvet ropes.
- makeChandelier(s): crystal chandelier with candle flames + halos (night interior glow).
- makeTable(T): kidney blackjack table (felt texture with the arc + betting circles, padded rail, brass strip, chip tray, card shoe, discard holder); returns shoe/tray/dh to hide per shot.
- casinoTex().felt(colour): felt in any colour (green / blue / red = different casinos).
- chipStack / looseStack / makeChip / makeHeap: REAL-looking clay chips (edge stripes, inlay ring, star) - normal size; heaps = instanced mountains of chips.
- makeCard(id): readable playing cards (8H, KD, ...), red patterned back; userData.setId swaps the face.
- makeStool(T, h) / makeChair(T): casino stool (padded seat + brass ring) and high-backed chair.
- makeMarquee(): HIGH LIMIT bulb sign (setName swaps). makePendant(): table lamp.
- makeRuleSheet(): gold-trimmed sheet that unrolls, 5 handwritten lines write on + glow. makePen(): gold pen.
- makeScale(): brass balance (setTilt). makeAgreement(): sealed gold-trimmed contract that opens + glows.
- makeCoin(): REAL US golden dollar (money/coin_dollar.png, public domain photo, load it into globalThis.__coinImg first) that splits 80/20.
- makeFronts(): Atlantic-City-style night BOARDWALK with three different casinos (GILDED ACE stone + balustrade, LUCKY STAR red tower with stars,
  MOONLIGHT PALACE blue art-deco + dome): bulb-border marquee signs, canopies, columns, glowing curtained windows, palms, valet stand, lamp posts.
- outfits.ts: DON (charcoal blazer + light-blue open-collar shirt), dealers (white shirt, black vest, bow tie), pit boss (dark suit, red tie), onlookers.
- Camera move "felt-level swoop": start ~6 cm above the felt between normal chip stacks, rise to ~1.4 m in 1.5 s (videos/Casino_Discount/src/Scene.tsx S1).
- Lesson: seated people seen from felt level read as floating heads - raise the seat (stool) / camera so shoulders, arms and hands show.
