# Aurivane: The Gilded Reach

An original 3D space empire game for iPad, iPhone and desktop browsers, in a futuristic art deco style. Chart unknown worlds, settle colonies, set planet policies, build stations and fleets, and trade or fight with three rival empires. Your capital can grow to cover its whole planet, but only if the rest of the empire feeds it.

Play: https://elampon26.github.io/City-Builder/

The earlier city builder is still at https://elampon26.github.io/City-Builder/city/

## Controls

| Action | Touch | Mouse |
| --- | --- | --- |
| Turn the view | One finger | Drag |
| Move | Two fingers | Right-drag or Shift-drag |
| Zoom | Pinch | Scroll |
| Select a world | Tap | Click |

Zoom in on a world to reach orbit, and again to reach its surface.

## Run it locally

    python3 -m http.server

Then open http://localhost:8000. There is no build step.

## Files

| File | Holds |
| --- | --- |
| `js/data.js` | Worlds, empires, ships, stations, policies, discoveries, story |
| `js/sim.js` | Every rule: economy, fleets, battles, rivals. No drawing code |
| `js/main.js` | Camera, panels, advisor, conversations, saving |
| `js/space.js` | Star map, orbital view and battle scenes |
| `js/surface.js` | City surfaces |
| `js/planet.js` | Worlds: painted once into textures, then lit, with the city spreading over them |
| `js/ships.js`, `js/hull.js` | Ships and stations for each empire, and their finish |
| `js/models.js` | City towers |
| `js/material.js`, `js/sky.js`, `js/post.js` | Materials, sky and screen effects |
| `city/` | The original city builder |
| `vendor/` | three.js 0.186.1 (MIT) |

## Fleets and war

- **Fleets** (top right) lists every world you own, the ships stationed there and its defense strength. "Bring ships" and "Move" send ships between worlds. The same controls are on each world's Ships tab.
- Every settled world has guns of its own. Stationed ships and Bastions add to them.
- Rivals gather before they attack you, and you see the target and a countdown. Only one offensive is aimed at you at a time.
- A captured world is secure for 3 minutes. If you lose one, rivals pause and you get extra supply for 4 minutes.
- **Menu > Rivals** sets how hard they press: calm, balanced or fierce.

## Sectors

The map starts with 19 worlds. Three more sectors open at 5, 11 and 18 worlds held, adding 33 worlds, 25 of them independent. Independent worlds join by envoy (two missions at a time, sent from an Exchange nearby) or by force, and each brings a trade such as extra supply, food or science. Each outer sector is also home to a power of its own: the Patina Court, the Lamplit Order and the Crown Perpetual. Their crews are 20%, 45% and 75% stronger ship for ship, and their treaties are worth more. Every sector that opens slows the powers you already know for good.

## Supply

Supply is income. Every world you hold adds supply each minute for as long as you hold it, and the total never runs back down. Tap Supply to see what each world makes. Ships and stations use supply while they exist and give it back when they are gone.

## Envoys and uprisings

Envoys have a chance of success, shown before you send them. A refusal makes the next attempt 15 points likelier. Once you hold 8 worlds, one to three of them may break away in an uprising, about every 20 minutes on the balanced setting. Worlds with a strong ship stationed (defense 55 or more from ships) are never picked. Rivals have uprisings too.

## Ships

Lancer, Regent, Halberd (triple damage to Bastions and city guns), Sovereign and Meridian. The last three need discoveries.

## Far regions

Three more regions open at 25, 33 and 42 worlds held, for 91 worlds in all. The Amber Drift has the Kestrel Free Port (one world) and the Sisters of Ambrel (three). The Broken Stair belongs to the Ninefold Wall and the Far Shore to the Long Regency, with five fortified worlds each, plus the one-world Hermitage.

- **Jump gates** go over your capital and marked gate sites. Fleets pass between any two in 3 seconds.
- **Platforms** depend on the kind of world. A capital can hold anything.
- **Orders**: a red light marks a world you have just gained and not yet given a purpose.
- **Purposes**: City spreads three times as fast and lifts worlds nearby, Industry makes about three times the supply, Science seven times the science, and Navy builds ships a third cheaper, doubles the guns and makes stationed ships fight 50% harder.
- **Proud worlds** turn envoys away about 95% of the time until they get what they want.
- **Gas giants** have floating cities you can visit.
