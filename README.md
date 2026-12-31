# Fat Fish Fjord

A one-thumb 3D arcade game. Plain HTML, CSS and JavaScript, plus one small function that saves progress.

- `src/js/config.js`: prices, speeds, places. `sim.js`: the rules. `ui.js`, `audio.js`: buttons and sound. `cloud.js`, `main.js`: saving and the game loop.
- `src/world/1.js` to `6.js`: the 3D scene, one long script kept in parts. `build.mjs` joins them and adds the 3D engine and fonts from npm.
- `src/js/market.js`: the winter market with its lagoon, grill, forest and bear. `river.js`: waterfall, log boom and drag net. `hollow.js`: mushrooms and moose. `peak.js`, `quarry.js`: the gondola, the cocoa lake and the amber quarry. `cove.js`, `giants.js`: the pufferfish balloon, the beach, the giants and their ring.
- `api/save.js`: the save server.

## Where progress is kept

1. In the browser, every few seconds.
2. In a cookie set by the server, every 30 seconds, renewed for 400 days each time.
3. In the project's private Vercel Blob store, every 10 minutes and when the player leaves. Each player has a code (in the game's settings) that opens the same progress on another device.

The save that is further along always wins. The free Vercel plan allows 2,000 Blob writes a month for the whole account, so `api/save.js` stops writing online for the day at 60. Raise `DAILY` there on a paid plan.

Three.js (MIT) and the fonts Lilita One and Nunito (SIL OFL) are included with their licences.
