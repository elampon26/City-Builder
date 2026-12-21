# City-Builder: Aurivane

An original 3D city-planet builder for iPad, iPhone and desktop browsers. You start on an empty island. The city spreads and rises on its own, and new decks are built over the old streets, which stay below to explore.

## Controls

| Action | Touch | Mouse |
| --- | --- | --- |
| Turn and tilt the view | One finger | Drag |
| Move | Two fingers | Right-drag or Shift-drag |
| Zoom | Pinch | Scroll |
| Build or select | Tap | Click |

Keep zooming out to reach orbit.

## Play it from GitHub

In the repository, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`. The game appears at `https://elampon26.github.io/City-Builder/`. On an iPad, open that address in Safari and choose **Share > Add to Home Screen**. It picks up each update the next time it opens online.

Cities are saved in the browser. Use **Menu > Copy code** to back one up or move it.

## Run it locally

    python3 -m http.server

Then open http://localhost:8000. There is no build step.

## Files

| File | Holds |
| --- | --- |
| `js/data.js` | City plan, buildings and their numbers, relics |
| `js/main.js` | Rules, goals, saving, camera, interface |
| `js/material.js` | The shader for stone, glass, streets and ground |
| `js/shapes.js` | Building, tree and vehicle models |
| `js/world.js` | Terrain, water, sky and forests |
| `js/post.js` | Ambient shadow and sun shafts |
| `js/planet.js` | The view from orbit |
| `vendor/` | three.js 0.186.1 (MIT) |
