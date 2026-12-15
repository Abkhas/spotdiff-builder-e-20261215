// THE 11:59 TO LASTLIGHT — campaign constants. Every count on the sheet is
// one of these numbers; nothing on the cover is claimed that is not here.
export const CAMPAIGN = {
  lines: 4,
  stopsPerLine: 6,
  stops: 24,                 // 4 lines x 6 stops
  swapsPerStop: 14,
  finaleSwaps: 12,
  totalSwaps: 24 * 14 + 12,  // 348 swapped details in the whole season
  lookalikesPerStop: 8,
  totalLookalikes: 24 * 8,   // 192 honest lookalikes (decoys)
  swapClasses: 16,
  accusationsPerStop: 14,
  porterClaimSeconds: 25,    // the saboteur porter claims one swap this often
  stopSeconds: 150,
};

export const LINES = [
  { name: "MIDNIGHT LINE", wall: "#173a3f", wallDark: "#0f2a2e", trim: "#c9973f", seat: "#7a2e35", curtain: "#a63d40", sky: "#12263f", accent: "#e8b34b" },
  { name: "SNOW LINE", wall: "#2c2a4a", wallDark: "#1e1c38", trim: "#b8c4e0", seat: "#3d5a80", curtain: "#7f6aa8", sky: "#1b2a4a", accent: "#dfe9ff" },
  { name: "AMBER LINE", wall: "#4a2f1d", wallDark: "#36200f", trim: "#d99a4e", seat: "#8a5a2b", curtain: "#b3542e", sky: "#3a2340", accent: "#f2c063" },
  { name: "COAST LINE", wall: "#173f35", wallDark: "#0f2e27", trim: "#c9b458", seat: "#275e63", curtain: "#c96f4a", sky: "#10283e", accent: "#7fd1c0" },
];

export const STOP_NAMES = [
  "Emberfall", "Kettlewick", "Low Lantern", "Pale Junction", "Thistledown", "Vesper Halt",
  "Frostmere", "Nine Pines", "Glasswater", "Hollow Bell", "Rimegate", "Saint Sleet",
  "Cinderford", "Moth Hollow", "Brassfield", "Duskmarket", "Ochre Steps", "Lastlight Approach",
  "Saltmarsh", "Gullcry", "Tidepool Siding", "Lantern Shoal", "Wrecklight", "LASTLIGHT",
];

export const STOP_SCENERY = [
  "hills", "village", "hills", "village", "pines", "village",
  "snow", "pines", "snow", "village", "snow", "pines",
  "desert", "hills", "village", "market", "desert", "village",
  "coast", "coast", "hills", "coast", "coast", "village",
];

// The 16 swap classes. Tier: 1 obvious / 2 subtle / 3 masterstroke.
// Points are what a find pays before stake and streak multipliers.
export const SWAP_CLASSES = [
  { id: "dial",     label: "DIAL OFFSET",    tier: 3, points: 420, hint: "the carriage clock disagrees with itself" },
  { id: "numeral",  label: "NUMERAL SWAP",   tier: 3, points: 420, hint: "a Roman numeral on the clock face changed" },
  { id: "tag",      label: "TAG NUMBER",     tier: 3, points: 380, hint: "a luggage tag was renumbered" },
  { id: "letter",   label: "SIGN LETTER",    tier: 2, points: 260, hint: "one letter on a sign is wrong" },
  { id: "teeth",    label: "KEY TEETH",      tier: 3, points: 380, hint: "the porter's key lost a tooth" },
  { id: "feather",  label: "FEATHER GONE",   tier: 2, points: 240, hint: "a hat feather vanished" },
  { id: "stripe",   label: "STRIPE MOVED",   tier: 1, points: 140, hint: "a suitcase stripe slid sideways" },
  { id: "lamp",     label: "LAMP SHADE",     tier: 1, points: 140, hint: "a lamp shade changed colour" },
  { id: "moon",     label: "MOON SWELLED",   tier: 1, points: 160, hint: "the moon outside grew" },
  { id: "star",     label: "STAR MISSING",   tier: 2, points: 260, hint: "one star was taken from the sky" },
  { id: "scarf",    label: "SCARF COLOUR",   tier: 1, points: 140, hint: "a passenger's scarf changed" },
  { id: "cup",      label: "CUP HANDLE",     tier: 2, points: 280, hint: "a teacup handle flipped sides" },
  { id: "dot",      label: "ROUTE DOT",      tier: 3, points: 400, hint: "a station dot moved on the route map" },
  { id: "button",   label: "SEAT BUTTON",    tier: 2, points: 240, hint: "a seat button went missing" },
  { id: "tail",     label: "CAT TAIL",       tier: 2, points: 280, hint: "the carriage cat's tail curled the other way" },
  { id: "curtain",  label: "CURTAIN TIE",    tier: 1, points: 160, hint: "a curtain tie came undone" },
];

// Priced decisions. Blind pressing is negative-EV: a wrong accusation burns
// the whole stake and hands the porter a free claim.
export const STAKES = [
  { n: 1, pay: 120, burn: 1, label: "STAKE 1x +120" },
  { n: 2, pay: 260, burn: 2, label: "STAKE 2x +260" },
  { n: 3, pay: 420, burn: 3, label: "3x +420+REFUND" },
];

export const TOOLS = [
  { id: "lantern", label: "LANTERN -40", cost: 40, charges: 6, desc: "dashed ring around one swap" },
  { id: "timetable", label: "TIMETABLE -75", cost: 75, charges: 4, desc: "names the quadrant holding a swap" },
  { id: "brake", label: "BRAKE -150", cost: 150, charges: 1, desc: "+20s before departure, once a stop" },
  { id: "freeze", label: "FREEZE -150", cost: 150, charges: 3, desc: "porter cannot claim for 30s" },
];

export const CHARMS = [
  { name: "Brass Whistle", price: 180, desc: "porter claims 5s slower" },
  { name: "Oilskin Map", price: 220, desc: "timetable names the exact seat bay" },
  { name: "Spare Lantern", price: 160, desc: "+2 lantern charges" },
  { name: "Conductor's Punch", price: 260, desc: "stake refund also at 2x" },
  { name: "Velvet Gloves", price: 140, desc: "first wrong click each stop is free" },
  { name: "Midnight Thermos", price: 120, desc: "+15s at every stop" },
  { name: "Cat's Bell", price: 200, desc: "the cat stares at one swap a stop" },
  { name: "Silver Timetable", price: 300, desc: "wrong clicks no longer feed the porter" },
];

export const COMMISSIONS = [
  { name: "Widow of Vesper Halt", want: "find 3 DIAL OFFSET swaps", pay: 600 },
  { name: "The Kettlewick Twins", want: "clear a stop with no wrong click", pay: 500 },
  { name: "Inspector Halden", want: "out-claim the porter 10-4 or better", pay: 800 },
  { name: "Moth Hollow Postmaster", want: "spot 5 TAG NUMBER swaps", pay: 550 },
  { name: "The Snow Line Choir", want: "finish a Snow stop under 60s", pay: 650 },
  { name: "Captain Gullcry", want: "name the saboteur at stake 3x", pay: 1200 },
];

export const MODIFIERS = [
  { name: "Lamp Oil Low", desc: "lantern ring shrinks, finds pay +25%" },
  { name: "Crowded Carriage", desc: "two extra passengers, decoys double" },
  { name: "Tunnel Dark", desc: "windows black for 10s in every 40s" },
  { name: "Express Running", desc: "stop clock -30s, stake pays +50%" },
  { name: "Frost on Glass", desc: "window swaps hide until lantern-lit" },
  { name: "Porter's Night Off", desc: "no race; every find must be staked" },
];

export const PORTERS = [
  { name: "PORTER VANCE", desc: "claims Obvious swaps first; key ring of 3", price: 300 },
  { name: "PORTER MIRELA", desc: "hunts Subtle swaps; scarf never matches", price: 450 },
  { name: "PORTER ODO", desc: "slow, but every claim burns your streak", price: 600 },
];

export const FINALE = {
  swaps: 12,
  accusePay: 2400,
  accuseBurn: 900,
  ledger: [
    ["348 swaps hunted", "+6,720"],
    ["streak bonuses", "+1,140"],
    ["lanterns + timetables", "-460"],
    ["brakes pulled", "-300"],
    ["wrong accusations x3", "-270"],
  ],
};
