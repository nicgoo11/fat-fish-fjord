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

    counters: [
      { x: -2.5, z: -7.2, w: 3.2, r: 1.7, cap: 30 },
      { x: -12, z: -7.2, w: 3.2, r: 1.7, cap: 30 }
    ],
    cash: [
      { x: 2.4, z: -6.0, r: 1.35 },
      { x: -8.9, z: -6.0, r: 1.35 }
    ],

    landings: [{ x: 4.9, z: -1.6 }, { x: 4.9, z: 1.9 }, { x: 4.9, z: 5.4 }],

    // Ice river: opens south of the yard with the "ice" build. Blocks float out of the glacier mouth at x0 and drift east to the sea.
    // Walkable once built: the bank (yard.z1..z0) and the shallow water (z0..z1), both between x0 and yard.x1.
    river: {
      x0: -6.4, z0: 10.4, z1: 15.2, flow: 0.42, every: 4.4, max: 5, wade: 0.85, swing: 0.45,
      small: { r: 0.8, hp: 4 }, big: { r: 1.25, hp: 10 },
      bank: [{ x: -0.6, z: 8.8 }, { x: 3.4, z: 8.8 }, { x: -4.2, z: 8.8 }, { x: 1.4, z: 9.9 }, { x: -2.6, z: 9.9 }] // freed fish land here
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
    gold:    { name: 'Golden koi',  price: 25, slabs: 6,  weight: 1.0, len: 3.0, girth: 0.78 }
  };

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
    { id: 'smoke',    name: 'Smokehouse',      blurb: 'Every slab sells for double',  cost: 1100, x: -12.5, z: 2.4,  after: ['yard', 'tuna'],     icon: 'smoke' },
    { id: 'counter2', name: 'Second counter',  blurb: 'Serve two lines at once',      cost: 1700, x: -12,   z: -4.2, after: ['smoke'],            icon: 'counter' },
    { id: 'glacier',  name: 'Ice drill',       blurb: 'Huge glacier cod arrive',      cost: 2800, x: 5.2,   z: 7.0,  after: ['ice', 'hauler', 'smoke'], icon: 'drill' },
    { id: 'ship',     name: 'Sail onward',     blurb: 'Open a new, richer harbor',    cost: 7500, x: -12.5, z: 6.4,  after: ['glacier', 'counter2', 'cashier'], icon: 'ship' }
  ];

  // Personal upgrades bought from the menu.
  FJ.SKILLS = [
    { id: 'boots',  name: 'Boots',    blurb: 'Walk faster',        base: 25, grow: 1.75, max: 8 },
    { id: 'arms',   name: 'Strength', blurb: 'Haul heavier fish',  base: 30, grow: 1.75, max: 8 },
    { id: 'pick',   name: 'Ice pick', blurb: 'Smash ice faster',   base: 30, grow: 1.75, max: 8 },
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
