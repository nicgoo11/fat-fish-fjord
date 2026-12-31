/* Fat Fish Fjord: numbers, places and prices. Shared by every other script.
   World axes: x grows toward the sea (east), z grows toward the player's near side (south), y is up. Units are metres. */
window.FJ = window.FJ || {};
{
  const FJ = window.FJ;

  FJ.CFG = {
    // Camera yaw. Screen right in world = (cos yaw, -sin yaw); screen up in world = (-sin yaw, -cos yaw).
    camYaw: -0.6,

    // Walkable ground. The west yard opens with the "yard" build.
    yard: { x0: -7, x1: 7, z0: -7.4, z1: 8 },
    westX0: -17,

    fenceZ: -8.2,              // the net fence between yard and crowd (runs along x)
    crowd: { x0: -19, x1: 7, z0: -24, z1: -9.6 }, // where waiting penguins stand
    shoreX: 7.6,               // water begins east of here

    saw: { x: -2.6, z: 1.2, r: 3.8, w: 2.4, d: 1.6 },   // blade station; fish enter from the east side
    sawQueue: [{ x: 0.2, z: 3.4 }, { x: 0.2, z: 5.2 }], // fish waiting for the blade
    tray: { x: -5.2, z: 1.2, r: 1.35, cap: 40 },        // cut slabs pile up here
    store: { x: -7.1, z: -12.4, w: 4.6, d: 7.6, cap: 400 }, // the netted pen of the "store" build, beyond the fence between two queues: what the tray cannot hold is heaped up in it

    counters: [
      { x: -2.5, z: -7.2, w: 3.2, r: 1.7, cap: 30 },
      { x: -12, z: -7.2, w: 3.2, r: 1.7, cap: 30 },
      { x: -20.6, z: -7.2, w: 3.2, r: 1.7, cap: 40 },     // the winter market stall: takes any fish and pays CFG.grove.price times as much
      { x: 66.2, z: -7.2, w: 3.2, r: 1.7, cap: 40 },     // Cocoa Peak, see peak below
      { x: 72.4, z: -7.2, w: 3.2, r: 1.7, cap: 40 }      // its second till, the "till2" build
    ],
    cash: [
      { x: 2.4, z: -6.0, r: 1.35 },
      { x: -8.9, z: -6.0, r: 1.35 },
      { x: -24.2, z: -5.9, r: 1.35 },
      { x: 69.3, z: -5.9, r: 1.35 },
      { x: 74.9, z: -5.8, r: 1.2 },
      { x: 113.4, z: -5.4, r: 1.35 }                     // Giant Cove; there is no counter there, the crowd throws its cash over the net
    ],

    landings: [{ x: 4.9, z: -1.6 }, { x: 4.9, z: 1.9 }, { x: 4.9, z: 5.4 }],

    // Ice river: opens south of the yard with the "ice" build. Blocks float out of the glacier mouth at x0 and drift east to the sea.
    // Walkable once built: the bank (yard.z1..z0) and the shallow water (z0..z1), both between x0 and yard.x1.
    river: {
      x0: -6.4, z0: 10.4, z1: 15.2, flow: 0.42, every: 4.4, max: 5, wade: 0.85, swing: 0.45,
      small: { r: 0.8, hp: 4 }, big: { r: 1.25, hp: 10 }, giant: { r: 1.95, hp: 45, every: 75, first: 20 }, // hp of a giant grows with each harbor
      falls: 8.2,            // the river drops over a waterfall here; what gets past is lost
      // The drag net of the "trawl" build: taken from the rack by the falls, pulled upstream through the swarm, emptied at the crate.
      trawl: { rack: { x: 5.9, z: 9.5, r: 0.95 }, crate: { x: -5.1, z: 9.5, r: 1.3 }, perBale: 8, cap: 24, swarm: 90, regrow: 2.6 },
      boom: 7.5,             // with the "boom" build, a chain of logs here holds the ice back
      bank: [{ x: -0.6, z: 8.7 }, { x: 3.4, z: 8.7 }, { x: 1.6, z: 9.9 }, { x: -1.6, z: 9.9 }] // freed fish land here
    },

    // Winter market: opens west of the west yard with the "grove" build. A lagoon full of small fish, a stall, presents, a hungry bear.
    // Walkable once built: x0..westX0, between yard.z0 and yard.z1, the lagoon included (it is shallow).
    grove: {
      x0: -32.6, price: 1.6, lights: 1.5,                    // lights: extra factor once the big tree is lit
      lagoon: { x: -27.6, z: 2.5, rx: 4.6, rz: 4.3, wade: 0.8, scoop: 0.5, max: 60, regrow: 2.2 }, // ellipse; scoop = seconds per dip of the net
      tree: { x: -20.2, z: 3.4, r: 0.8 },                    // the big tree of the "lights" build, solid
      gifts: [{ x: -18.4, z: 1.2 }, { x: -22.2, z: 6.9 }, { x: -25.4, z: -2.9 }, { x: -29.2, z: -4.4 }, { x: -30.2, z: -2.7 }, { x: -18.0, z: 6.6 }, { x: -18.0, z: -4.6 }],
      giftEvery: 16, giftMax: 3,
      bear: { every: 55, from: { x: -30.5, z: -8.6 }, wait: { x: -27.0, z: -5.0 }, patience: 30, speed: 2.3, reach: 2.6 },
      // The grill of the "grill" build: raw fish go in on the west side, hot ones land on the board on the east side.
      grill: { x: -20.6, z: -1.6, w: 2.4, d: 1.5, cap: 40, time: 0.35, in: { x: -22.9, z: -1.6, r: 1.25 }, out: { x: -18.3, z: -1.6, r: 1.25 } }
    },

    // Mushroom hollow: opens west of the winter market with the "hollow" build, through a gap in the rocks (gate, z z0..gateZ at x = x1).
    // Mushrooms grow in patches; a moose with a lantern walks its round and does not like visitors.
    hollow: {
      x0: -46, x1: -32.6, z0: -6.9, z1: 7.4, gateZ: -2.9, gate: { x: -32.6, z: -4.9 },
      patches: [{ x: -36.0, z: 4.8 }, { x: -41.0, z: 5.7 }, { x: -44.5, z: 1.6 }, { x: -43.6, z: -4.6 }, { x: -38.6, z: -5.1 }], perPatch: 9, grow: 3.2,
      moose: { round: [{ x: -38.0, z: 0.2 }, { x: -41.2, z: -1.6 }, { x: -42.2, z: 2.0 }, { x: -38.6, z: 2.9 }], speed: 1.6, rest: 1.5, sight: 4.9, half: 0.5, notice: 0.55, chase: 5 } // half: half the angle of its light, radians
    },

    // Cocoa Peak: a place of its own, far off at x > 50, reached by gondola. A lake of hot cocoa west of a dam (x = x0), a pump that
    // fills jugs, two tills, and east of x1 a quarry full of rocks with amber in them.
    peak: {
      x0: 60, x1: 76, z0: -7.4, z1: 8,
      gondola: { home: { x: 5.3, z: -4.2 }, top: { x: 73.5, z: 5.9 }, r: 0.95, wait: 0.55, ride: 2.6 }, // seconds to stand on the platform, seconds of the ride
      ports: [{ x: 60.2, z: -4.2 }, { x: 60.2, z: 0.4 }, { x: 60.2, z: 5.0 }],  // where the hose can be plugged into the dam
      rise: [0.034, 0.026, 0.030], drain: 0.16,        // pressure behind each port, 0..1, per second
      flow: 1.2, gush: 5.2,                            // cocoa per second: flow + gush * pressure
      burst: 14,                                       // seconds a port holds at full pressure before the wall leaks
      pump: { x: 67.0, z: 2.6, w: 2.0, d: 1.9, cap: 60, perJug: 3, brew: 0.5 },
      hose: { x: 64.4, z: 3.6, length: 11 },           // where the loose end lies at first; how far it reaches from the pump
      jugs: { x: 70.0, z: 2.5, r: 1.3, cap: 40 },
      quarry: { x1: 93.4, cols: 6, rows: 6, x: 79.2, z: -5.9, gap: 2.35, r: 0.95, hp: 5, more: 2.2, regrow: 55, gems: 40 } // hp + more * column
    },

    // Giant Cove: a third place, at x > 100, reached by a pufferfish balloon. Colossal fish swim in from the sea in the east. The otter throws a hook
    // from the shore, hauls one sideways onto a track of logs (it lies along z, its face to the south), goes behind it and pushes it north through a
    // spinning ring of blades. The slices fly over the net into the crowd, cash flies back.
    cove: {
      x0: 108, x1: 123, z0: -7.4, z1: 12.4, shore: 123.4,   // water east of the shore
      balloon: { home: { x: -9.2, z: 4.4 }, cove: { x: 110.6, z: 8.6 }, r: 0.95, wait: 0.55, ride: 2.8 },
      crowd: { x0: 109, x1: 128, z0: -23, z1: -9.6 },       // where slices come down
      hook: { x: 122.0, z: 3.4, r: 1.0 },                   // stand here to throw it
      swim: { x: 131.5, from: 141 },                        // where a giant waits, where it comes from
      rope: 7.6,                                            // metres between the otter and the middle of the giant while hauling, once the slack is in
      track: { x: 119.2, ring: -3.6, nose: -1.2 },          // ring = z of the blades, nose = z of the giant's north end when it comes to lie on the logs
      ringHalf: 2.2,                                        // half the width of the ring's frame, which is solid
      winch: { x: 112.2, z: 3.4 },
      slice: 0.42, head: 1.7,                               // metres per slice; the last metres are the head, which is not cut
      push: 0.95, heat: 4.5, frenzy: 1,                     // metres per second; seconds of pushing without a pause to full heat; at full heat a slice pays 1 + frenzy
      calm: [1.7, 3.0], warn: 0.55, fight: 1.15, snap: 0.9, // seconds: between two fights, of warning, of a fight; how long the rope holds when one pulls against it
      next: 5,                                              // seconds until another one comes
      kinds: {                                              // value is before the usual price factors
        eel:     { name: 'Ribbon eel',   value: 420,  len: 10.0, r: 1.05, weight: 2.3, share: 0.55 },
        king:    { name: 'King salmon',  value: 640,  len: 8.8,  r: 1.40, weight: 2.8, share: 0.35 },
        rainbow: { name: 'Rainbow giant', value: 1900, len: 8.8, r: 1.45, weight: 3.0, share: 0.10 }
      }
    },

    player: { speed: 4.6, r: 0.45, cap: 6, tow: 0.42 },  // tow = share of speed kept while hauling a weight-1 fish
    porter: { speed: 3.6, cap: 6 },
    hauler: { speed: 3.4 },

    cutTime: 0.55,             // seconds per slab
    serveTime: 0.28,           // seconds per slab handed over
    leapEvery: 5.5,            // seconds between fish while a landing is free
    goldChance: 0.07,
    rushEvery: 80, rushLen: 16, rushMult: 2
  };

  // Fish kinds. price is per slab before multipliers; len/girth are for physics and drawing.
  FJ.FISH = {
    salmon:  { name: 'Salmon',      price: 3,  slabs: 6,  weight: 1.0, len: 3.0, girth: 0.72 },
    tuna:    { name: 'Tuna',        price: 6,  slabs: 9,  weight: 1.5, len: 3.7, girth: 0.92 },
    glacier: { name: 'Glacier cod', price: 13, slabs: 12, weight: 2.1, len: 4.3, girth: 1.12 },
    gold:    { name: 'Golden koi',  price: 25, slabs: 6,  weight: 1.0, len: 3.0, girth: 0.78 },
    herring: { name: 'Herring',     price: 5,  slabs: 1,  weight: 0.2, len: 0.8, girth: 0.16, small: true }, // scooped whole from the lagoon, never hauled or cut
    shroom:  { name: 'Mushroom',    price: 8,  slabs: 1,  weight: 0.2, len: 0.6, girth: 0.25, small: true }, // picked in the hollow
    bale:    { name: 'Fish bale',   price: 24, slabs: 1,  weight: 0.5, len: 0.8, girth: 0.3, small: true, noGrill: true }, // eight or so river fish, pressed and tied
    cocoa:   { name: 'Cocoa jug',   price: 20, slabs: 1,  weight: 0.5, len: 0.6, girth: 0.3, small: true, noGrill: true }, // hot, from the peak
    amber:   { name: 'Amber',       price: 34, slabs: 1,  weight: 0.4, len: 0.5, girth: 0.3, small: true, noGrill: true }  // out of the quarry's rocks
  };
  // Off the grill: 'g-salmon' and so on. Same fish, browned, worth 2.5 times as much.
  FJ.GRILL_PRICE = 2.5;
  for (const k of Object.keys(FJ.FISH)) if (!FJ.FISH[k].noGrill) FJ.FISH['g-' + k] = { ...FJ.FISH[k], name: 'Grilled ' + FJ.FISH[k].name.toLowerCase(), price: FJ.FISH[k].price * FJ.GRILL_PRICE, raw: k, grilled: true };

  // Things built by standing on a pad and pouring cash in. A pad shows once everything in `after` is built.
  FJ.BUILDS = [
    { id: 'sled',     name: 'Sled',            blurb: 'Haul fish much faster',        cost: 15,   x: 1.6,   z: -1.6, after: [],                   icon: 'sled' },
    { id: 'ice',      name: 'Ice river',       blurb: 'Smash the ice, free big fish', cost: 30,   x: -0.2,  z: 7.0,  after: ['sled'],             icon: 'ice' },
    { id: 'saw2',     name: 'Bigger saw',      blurb: 'Cuts twice as fast',           cost: 45,   x: -5.4,  z: 5.0,  after: ['sled'],             icon: 'saw' },
    { id: 'porter',   name: 'Hire a porter',   blurb: 'Carries slabs to the counter', cost: 90,   x: -5.6,  z: -3.2, after: ['saw2'],             icon: 'porter' },
    { id: 'yard',     name: 'West yard',       blurb: 'More room to build',           cost: 160,  x: -5.6,  z: -5.6, after: ['porter'],           icon: 'expand' },
    { id: 'tuna',     name: 'Deep nets',       blurb: 'Tuna start leaping in',        cost: 300,  x: 2.2,   z: 6.6,  after: ['porter'],           icon: 'net' },
    { id: 'cashier',  name: 'Hire a cashier',  blurb: 'Cash goes to you by itself',   cost: 450,  x: 5.2,   z: -5.6, after: ['yard'],             icon: 'cashier' },
    { id: 'hauler',   name: 'Hire a hauler',   blurb: 'Drags fish to the saw',        cost: 700,  x: -2.6,  z: 6.6,  after: ['tuna'],             icon: 'hauler' },
    { id: 'breaker',  name: 'Hire an ice breaker', blurb: 'Smashes blocks all day', cost: 900,  x: -5.4,  z: 6.8,  after: ['ice', 'hauler'],    icon: 'breaker' },
    { id: 'boom',     name: 'Log boom',        blurb: 'Stops the ice at the waterfall', cost: 1250, x: -5.4, z: 6.8, after: ['breaker'],          icon: 'boom' },
    { id: 'breaker2', name: 'Second ice breaker', blurb: 'Two pickaxes, twice the fish', cost: 3000, x: -5.4, z: 6.8, after: ['breaker', 'boom'], icon: 'breaker2' },
    { id: 'trawl',    name: 'Drag net',        blurb: 'Pull it upstream, full of fish', cost: 750, x: 5.9, z: 9.5, after: ['ice', 'hauler'],     icon: 'trawl' },
    { id: 'smoke',    name: 'Smokehouse',      blurb: 'Every slab sells for double',  cost: 1100, x: -12.5, z: 2.4,  after: ['yard', 'tuna'],     icon: 'smoke' },
    { id: 'grove',    name: 'Winter market',   blurb: 'A lagoon, presents, better prices', cost: 420, x: -15.2, z: -1.6, after: ['yard', 'tuna'], icon: 'grove' },
    { id: 'netter',   name: 'Hire a fisher',   blurb: 'Scoops fish for the market',   cost: 1300, x: -21.6, z: 1.3, after: ['grove', 'hauler'], icon: 'netter' },
    { id: 'grill',    name: 'Fish grill',      blurb: 'Hot fish sells for far more',  cost: 950,  x: -20.6, z: -1.6, after: ['grove'],            icon: 'grill' },
    { id: 'cook',     name: 'Hire a cook',     blurb: 'Takes hot fish to the stall',  cost: 2600, x: -17.9, z: -4.6, after: ['grill', 'netter'],  icon: 'cook' },
    { id: 'hollow',   name: 'Mushroom hollow', blurb: 'Pick mushrooms, mind the moose', cost: 2400, x: -31.0, z: -5.2, after: ['grove', 'smoke'], icon: 'hollow' },
    { id: 'forager',  name: 'Hire a forager',  blurb: 'Picks mushrooms, friend of the moose', cost: 4200, x: -34.6, z: -4.9, after: ['hollow', 'netter'], icon: 'forager' },
    { id: 'store',    name: 'Cold store',      blurb: 'Holds 400 slabs, the saw never stops', cost: 1900, x: -6.6, z: -5.2, after: ['yard', 'hauler'], icon: 'store' },
    { id: 'lights',   name: 'Light the big tree', blurb: 'Market pays half as much again', cost: 2200, x: -20.2, z: 5.8, after: ['grove', 'smoke'], icon: 'lights' },
    { id: 'gondola',  name: 'Gondola',         blurb: 'Ride up to Cocoa Peak',        cost: 3400, x: 5.3, z: -4.2, after: ['grove', 'cashier', 'smoke'], icon: 'gondola' },
    { id: 'hose2',    name: 'Wide hose',       blurb: 'Pumps twice as much cocoa',    cost: 2600, x: 63.4, z: -1.6, after: ['gondola'],         icon: 'hose' },
    { id: 'barista',  name: 'Hire a barista',  blurb: 'Carries cocoa to the tills',   cost: 3000, x: 71.6, z: -1.3, after: ['gondola'],         icon: 'barista' },
    { id: 'till2',    name: 'Second till',     blurb: 'Two lines for hot cocoa',      cost: 3600, x: 72.4, z: -4.3, after: ['barista'],         icon: 'counter' },
    { id: 'quarry',   name: 'Amber quarry',    blurb: 'Smash rocks, find amber',      cost: 4200, x: 74.5, z: 1.6, after: ['gondola'],          icon: 'quarry' },
    { id: 'plumber',  name: 'Hire a plumber',  blurb: 'Moves the hose for you',       cost: 5200, x: 63.8, z: 6.6, after: ['hose2', 'barista'], icon: 'plumber' },
    { id: 'miner',    name: 'Hire a miner',    blurb: 'Digs amber all day',           cost: 6800, x: 76.9, z: 6.4, after: ['quarry', 'barista'], icon: 'miner' },
    { id: 'balloon',  name: 'Puffer balloon',  blurb: 'Fly to Giant Cove',            cost: 3900, x: -9.2, z: 4.4, after: ['cashier', 'smoke', 'hauler'], icon: 'balloon' },
    { id: 'rollers',  name: 'Log rollers',     blurb: 'Giants slide much faster',     cost: 2400, x: 115.0, z: 1.0, after: ['balloon'],         icon: 'rollers' },
    { id: 'blades',   name: 'Thin blades',     blurb: 'Twice the slices, more cash',  cost: 3200, x: 115.0, z: -2.8, after: ['balloon'],        icon: 'blades' },
    { id: 'stands',   name: 'Grandstand',      blurb: 'A bigger crowd pays more',     cost: 4000, x: 109.9, z: -4.4, after: ['blades'],         icon: 'stands' },
    { id: 'winch',    name: 'Rope winch',      blurb: 'Hauls giants in by itself',    cost: 4800, x: 112.2, z: 3.4, after: ['rollers'],         icon: 'winch' },
    { id: 'ox',       name: 'Hire a musk ox',  blurb: 'Pushes giants all day',        cost: 6400, x: 115.4, z: 9.6, after: ['winch', 'blades'], icon: 'ox' },
    { id: 'counter2', name: 'Second counter',  blurb: 'Serve two lines at once',      cost: 1700, x: -12,   z: -4.2, after: ['smoke'],            icon: 'counter' },
    { id: 'glacier',  name: 'Ice drill',       blurb: 'Huge glacier cod arrive',      cost: 2800, x: 5.2,   z: 7.0,  after: ['ice', 'hauler', 'smoke'], icon: 'drill' },
    { id: 'ship',     name: 'Sail onward',     blurb: 'Open a new, richer harbor',    cost: 7500, x: -12.5, z: 6.4,  after: ['glacier', 'counter2', 'cashier'], icon: 'ship' }
  ];

  // Personal upgrades bought from the menu.
  FJ.SKILLS = [
    { id: 'boots',  name: 'Boots',    blurb: 'Walk faster',        base: 25, grow: 1.75, max: 8 },
    { id: 'arms',   name: 'Strength', blurb: 'Haul heavier fish',  base: 30, grow: 1.75, max: 8 },
    { id: 'pick',   name: 'Ice pick', blurb: 'Smash ice faster',   base: 30, grow: 1.75, max: 8 },
    { id: 'net',    name: 'Fishing net', blurb: 'Scoop up more fish', base: 40, grow: 1.9, max: 8 },
    { id: 'pack',   name: 'Backpack', blurb: 'Carry more slabs',   base: 35, grow: 1.8,  max: 8 },
    { id: 'haggle', name: 'Haggling', blurb: 'Better prices',      base: 60, grow: 2.0,  max: 8 }
  ];

  FJ.HARBORS = [
    { name: 'Dawn Fjord' },
    { name: 'Noon Floe' },
    { name: 'Aurora Bay' }
  ];
  FJ.COST_PER_HARBOR = 2.6;   // build costs multiply by this for each harbor sailed to
  FJ.PRICE_PER_HARBOR = 2.0;

  FJ.fmt = n => {
    n = Math.floor(n);
    if (n < 1e4) return String(n);
    if (n < 1e6) return (n / 1e3).toFixed(n < 1e5 ? 1 : 0).replace(/\.0$/, '') + 'K';
    if (n < 1e9) return (n / 1e6).toFixed(n < 1e8 ? 1 : 0).replace(/\.0$/, '') + 'M';
    return (n / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  };
}
