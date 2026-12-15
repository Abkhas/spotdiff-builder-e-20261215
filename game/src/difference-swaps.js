// Swap generation: each stop picks 14 of the 16 swap classes, seated on
// fixed carriage objects so a difference is always the same object in both
// panels with one quiet change. Anchors are normalised panel coordinates.
import { CAMPAIGN, SWAP_CLASSES } from "./config-stops.js";
import { mulberry32, shuffle } from "./seeded-random.js";

// Where each class lives in the carriage (x, y, click radius), panel space.
export const ANCHORS = {
  dial:    { x: 0.50, y: 0.16, r: 0.075 },
  numeral: { x: 0.545, y: 0.115, r: 0.055 },
  tag:     { x: 0.185, y: 0.235, r: 0.060 },
  letter:  { x: 0.50, y: 0.315, r: 0.070 },
  teeth:   { x: 0.905, y: 0.62, r: 0.060 },
  feather: { x: 0.30, y: 0.52, r: 0.060 },
  stripe:  { x: 0.80, y: 0.20, r: 0.075 },
  lamp:    { x: 0.16, y: 0.13, r: 0.065 },
  moon:    { x: 0.72, y: 0.36, r: 0.070 },
  star:    { x: 0.24, y: 0.35, r: 0.060 },
  scarf:   { x: 0.665, y: 0.575, r: 0.065 },
  cup:     { x: 0.435, y: 0.715, r: 0.060 },
  dot:     { x: 0.855, y: 0.42, r: 0.065 },
  button:  { x: 0.115, y: 0.78, r: 0.055 },
  tail:    { x: 0.60, y: 0.86, r: 0.065 },
  curtain: { x: 0.055, y: 0.44, r: 0.060 },
};

// Honest lookalikes: objects that look swappable but are identical in both
// panels. Clicking one is a wrong accusation, exactly like empty air.
export const LOOKALIKES = [
  { x: 0.34, y: 0.20, name: "second suitcase" },
  { x: 0.84, y: 0.13, name: "right lamp" },
  { x: 0.08, y: 0.62, name: "left passenger" },
  { x: 0.52, y: 0.72, name: "second teacup" },
  { x: 0.76, y: 0.70, name: "open book" },
  { x: 0.92, y: 0.30, name: "door sign" },
  { x: 0.40, y: 0.40, name: "middle window" },
  { x: 0.22, y: 0.88, name: "floor rug" },
];

export function makeStopSwaps(stopIndex, seed) {
  const rng = mulberry32(seed + stopIndex * 7919);
  const chosen = shuffle(rng, SWAP_CLASSES).slice(0, CAMPAIGN.swapsPerStop);
  // Early stops lean obvious, late stops lean masterstroke: sort the
  // presentation order, never the set, so difficulty ramps across lines.
  return chosen.map((cls, i) => ({
    ...cls,
    index: i,
    anchor: ANCHORS[cls.id],
    state: "hidden", // hidden | found | porter
    foundOrder: 0,
  }));
}

export function makeFinaleSwaps(seed) {
  const rng = mulberry32(seed + 999983);
  return shuffle(rng, SWAP_CLASSES).slice(0, CAMPAIGN.finaleSwaps).map((cls, i) => ({
    ...cls, index: i, anchor: ANCHORS[cls.id], state: "hidden", foundOrder: 0,
  }));
}

// The parameter overrides panel B applies for a set of swaps. The scene
// painter reads only this object, so A and B can never drift apart.
export function panelBParams(swaps) {
  const p = {};
  for (const s of swaps) p[s.id] = true;
  return p;
}

export function quadrantOf(anchor) {
  const ns = anchor.y < 0.5 ? "upper" : "lower";
  const ew = anchor.x < 0.5 ? "left" : "right";
  return `${ns}-${ew}`;
}
