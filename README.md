# Aurivane: The Gilded Reach

An original 3D space empire game for iPad, iPhone and desktop browsers, in a futuristic art deco style. Chart unknown worlds, settle colonies, set planet policies, build stations and fleets, upgrade a handful of named ships, and trade or fight with rival empires. Your capital can grow to cover its whole planet, but only if the rest of the empire feeds it.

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
| `js/weather.js` | Belts, moons, dust, storms, currents and the black hole |
| `js/effects.js` | Beams, sparks, shields and explosions |
| `js/surface.js` | City surfaces |
| `js/planet.js` | Worlds: painted once into textures, then lit, with the city spreading over them |
| `js/ships.js`, `js/hull.js` | Ships and stations for each empire, and their finish |
| `js/models.js` | City towers |
| `js/material.js`, `js/sky.js`, `js/post.js` | Materials, sky, shadows between towers and the final color finish |
| `city/` | The original city builder |
| `vendor/` | three.js 0.186.1 (MIT), Poiret One and Josefin Sans (OFL) |

## Fleets and ships

- You lead up to five fleets, not a swarm. The first is there from the start, and the rest come with new regions. Each has room for 4 ships at first and 6 at most. Sovereigns take 2 places and Meridians 3.
- Every warship has a name and a rank, and a ship that is destroyed is gone. Pull hurt ships out one at a time, or call a full retreat, before that happens.
- Upgrade weapons and armor (5 levels each), add one specialty and fit one rare part. Upgrades cost supply. The better ones also need salvage, which comes from battles or can be bought.
- Each fleet has a captain with a skill that improves with victories.
- Ship types counter each other. Lancers bring down small and large ships, Regents beat small ships and Halberds, Halberds break shields, guns and Bastions, and Sovereigns and Meridians beat anything their own size or smaller but dislike swarms.
- Before you attack, the planner shows what defends the target and your odds. Scout first, or it can't tell you. Ships from different places arrive together.

## Defenses

Each world can build a shield, guns and Monitors (defense ships that never leave). A shield protects the rest until it breaks. Rivals and independent worlds build the same things. A rival capital stays sealed while its power holds more than half of its other worlds.

Rivals gather before they attack, and you see the target and a countdown. They grow as you do, build against the ships you rely on, and may form a league if you get far ahead. **Menu > Rivals** sets how hard they press.

## Supply, belts and moons

Supply is spent, not lent: ships, upgrades, stations and defenses each cost it once. It comes from worlds, and even more from asteroid belts and moons, which have no people and are easy to raid. Claim them with an Ark or take them. A moon's guns help defend its planet. Tap Supply to see every source.

Pirates nest in belts and raid whatever is weakest. Clear a nest and its raids stop.

## Regions and space weather

The map starts with 19 worlds and grows to 115 in nine regions, opening at 5, 10, 15, 20, 26, 32, 38 and 45 worlds held. Most new worlds are independent. Each region past the first has at least one power of its own.

- **Dust** halves speed, hides what is inside and stops shields.
- **Storms** wander and burn hulls. **Wreckage** is slow and scrapes them.
- **Currents** more than double the speed of a fleet going their way.
- **The black hole** can't be crossed. Fleets go around.
- Choose the safe way or the short way when you send ships. **Jump gates** skip all of it.

## Envoys and uprisings

Envoys have a chance of success, shown before you send them. A refusal makes the next attempt 15 points likelier. Proud worlds refuse until they get what they want. Once you hold 8 worlds, one to three may break away in an uprising now and then. Worlds with strong ships or two Monitors are never picked.

## Purposes

City spreads three times as fast and lifts worlds nearby. Industry makes about three times the supply. Science makes seven times the science. Navy builds and upgrades ships a third cheaper, with more guns and Monitors. A red light marks a world that is waiting for orders.

## Older saves

Saves from before named ships are converted when they load. The strongest ships become the new fleets, and everything else becomes defenses and upgrades. The original save is kept in browser storage as `aurivane.reach.before4`.
