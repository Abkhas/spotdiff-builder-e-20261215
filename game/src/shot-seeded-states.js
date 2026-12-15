// Seeded screenshot states (?shot=cover|atlas|late|finale&seed=1).
// Each is a real mid-game state of the shipped code: found rings mirrored
// in both panels, several swaps still unfound, the counter live.
import { startStop } from "./campaign-state.js";

function markFound(g, count, porterCount) {
  // Found: spread across the carriage (dial, tag, route dot, key, cup,
  // feather...) so rings never cluster and subtle classes show on cover.
  const spread = ["dial", "tag", "dot", "teeth", "cup", "feather", "moon",
    "letter", "tail", "numeral", "star", "button", "stripe", "scarf", "lamp", "curtain"];
  const sorted = g.swaps.slice().sort((a, b) => spread.indexOf(a.id) - spread.indexOf(b.id));
  sorted.slice(0, count).forEach((s, i) => {
    s.state = "found";
    s.foundOrder = i + 1;
  });
  const rest = sorted.slice(count).sort((a, b) => a.tier - b.tier);
  rest.slice(0, porterCount).forEach((s) => { s.state = "porter"; });
  g.you = count;
  g.porter = porterCount;
  g.foundCounter = count;
  g.streak = count;
  const last = sorted[count - 1];
  if (last) {
    g.toast = `${last.label} — ${last.hint}`;
    g.toastPoints = last.points;
  }
}

export function applyShot(g, shot) {
  if (shot === "cover") {
    startStop(g, 5); // Vesper Halt, Midnight Line
    markFound(g, 6, 3); // 6 found, porter 3, 5 LEFT
    g.score = 2840;
    g.stake = 3;
    g.clock = 74;
    g.porterClock = 9;
    g.accusations = 11;
    g.charges = { lantern: 4, timetable: 3, brake: 1, freeze: 2 };
  } else if (shot === "atlas") {
    startStop(g, 11);
    markFound(g, 4, 2);
    g.score = 9120;
    g.stopsCleared = 9;
    g.screen = "atlas";
  } else if (shot === "late") {
    startStop(g, 17); // Lastlight Approach, Amber Line
    markFound(g, 9, 2); // 9 found, 3 LEFT
    g.score = 14860;
    g.stake = 2;
    g.clock = 41;
    g.porterClock = 17;
    g.accusations = 8;
    g.charges = { lantern: 2, timetable: 1, brake: 1, freeze: 1 };
    const hidden = g.swaps.filter((s) => s.state === "hidden")
      .sort((a, b) => b.tier - a.tier)[0];
    g.hintRing = hidden || null;
    g.toast = "Lantern lit — look inside the dashed ring (-40)";
    g.toastPoints = 0;
  } else if (shot === "finale") {
    startStop(g, 24);
    markFound(g, 7, 2); // 7 of 12 finale swaps, 3 LEFT
    g.score = 19840;
    g.stopsCleared = 21;
    g.screen = "finale";
  }
  return g;
}
