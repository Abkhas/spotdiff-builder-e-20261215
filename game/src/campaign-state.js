// Campaign state and rules: stakes, tools, the porter's claim clock,
// streaks, the between-stops dilemma fork, and the saboteur finale.
// Blind pressing is negative-EV by construction: a wrong accusation burns
// the whole stake, resets the streak and hands the porter a free claim.
import { CAMPAIGN, STAKES, TOOLS, PORTERS, FINALE } from "./config-stops.js";
import { makeStopSwaps, makeFinaleSwaps, quadrantOf } from "./difference-swaps.js";
import * as sfx from "./audio-synth.js";

export function createGame(seed) {
  return {
    seed,
    screen: "play", // play | atlas | dilemma | finale | complete
    stopIndex: 0,
    swaps: [],
    score: 0,
    stake: 3,
    streak: 0,
    bestStreak: 0,
    you: 0,
    porter: 0,
    wrong: 0,
    accusations: CAMPAIGN.accusationsPerStop,
    clock: CAMPAIGN.stopSeconds,
    porterClock: CAMPAIGN.porterClaimSeconds,
    porterFrozen: 0,
    brakeUsed: false,
    charges: Object.fromEntries(TOOLS.map((t) => [t.id, t.charges])),
    hintRing: null,
    hintQuadrant: null,
    toast: "",
    toastPoints: 0,
    banner: "",
    paused: false,
    foundCounter: 0,
    stopsCleared: 0,
    classesFound: {},
    finalePick: -1,
    saboteur: 1, // PORTER MIRELA, revealed only in the ledger
    ledger: [],
    time: 0,
  };
}

export function startStop(g, stopIndex) {
  g.stopIndex = stopIndex;
  g.swaps = stopIndex >= CAMPAIGN.stops
    ? makeFinaleSwaps(g.seed)
    : makeStopSwaps(stopIndex, g.seed);
  g.you = 0; g.porter = 0; g.wrong = 0; g.streak = 0;
  g.accusations = CAMPAIGN.accusationsPerStop;
  g.clock = CAMPAIGN.stopSeconds;
  g.porterClock = CAMPAIGN.porterClaimSeconds;
  g.porterFrozen = 0;
  g.brakeUsed = false;
  g.hintRing = null; g.hintQuadrant = null;
  g.foundCounter = 0;
  g.toast = ""; g.banner = "";
  g.screen = stopIndex >= CAMPAIGN.stops ? "finale" : "play";
}

export function remaining(g) {
  return g.swaps.filter((s) => s.state === "hidden").length;
}

export function setStake(g, n) {
  g.stake = n;
  sfx.playStake();
}

function porterClaims(g, reason) {
  const hidden = g.swaps.filter((s) => s.state === "hidden");
  if (!hidden.length) return;
  // The porter hunts obvious swaps first, then subtle, then masterstrokes.
  hidden.sort((a, b) => a.tier - b.tier || a.index - b.index);
  const target = hidden[0];
  target.state = "porter";
  g.porter++;
  g.porterClock = CAMPAIGN.porterClaimSeconds;
  g.toast = reason === "wrong"
    ? `Wrong — the porter claims ${target.label} free`
    : `The porter claims ${target.label}`;
  g.toastPoints = 0;
  sfx.playPorterClaim();
  checkStopEnd(g);
}

// Accuse a normalised panel point. Returns "found" | "wrong" | "already".
export function accuse(g, u, v) {
  if (g.screen !== "play" && g.screen !== "finale") return "wrong";
  let best = null, bestD = 1e9;
  for (const s of g.swaps) {
    const d = Math.hypot(s.anchor.x - u, (s.anchor.y - v) * 1.2);
    if (d < bestD) { bestD = d; best = s; }
  }
  if (best && bestD <= best.anchor.r && best.state !== "hidden") return "already";
  if (best && bestD <= best.anchor.r) {
    best.state = "found";
    best.foundOrder = ++g.foundCounter;
    g.you++;
    g.streak++;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    g.classesFound[best.id] = (g.classesFound[best.id] || 0) + 1;
    const stake = STAKES[g.stake - 1];
    const streakBonus = Math.min(150, (g.streak - 1) * 25);
    const gained = best.points + stake.pay + streakBonus;
    g.score += gained;
    if (g.stake === 3) g.accusations += 1; // stake refund at 3x
    g.toast = `${best.label} — ${best.hint}`;
    g.toastPoints = gained;
    g.hintRing = null; g.hintQuadrant = null;
    sfx.playFind(best.tier);
    checkStopEnd(g);
    return "found";
  }
  // Wrong: burn the stake, lose the streak, feed the porter.
  const stake = STAKES[g.stake - 1];
  g.wrong++;
  g.streak = 0;
  g.accusations = Math.max(0, g.accusations - stake.burn);
  g.score = Math.max(0, g.score - 30 * stake.burn);
  sfx.playWrong();
  porterClaims(g, "wrong");
  if (g.accusations <= 0) endStop(g, false);
  return "wrong";
}

export function useTool(g, toolId) {
  const tool = TOOLS.find((t) => t.id === toolId);
  if (!tool || g.charges[toolId] <= 0 || g.score < tool.cost) {
    g.toast = !tool ? "" : g.charges[toolId] <= 0 ? `${tool.label} — no charges left` : `Need ${tool.cost} to use ${tool.label}`;
    g.toastPoints = 0;
    return false;
  }
  const hidden = g.swaps.filter((s) => s.state === "hidden");
  if ((toolId === "lantern" || toolId === "timetable") && !hidden.length) return false;
  if (toolId === "brake" && g.brakeUsed) { g.toast = "Brake already pulled this stop"; return false; }
  g.charges[toolId]--;
  g.score -= tool.cost;
  if (toolId === "lantern") {
    const target = hidden.slice().sort((a, b) => b.tier - a.tier)[0];
    g.hintRing = target;
    g.toast = `Lantern lit — look inside the dashed ring (-${tool.cost})`;
    sfx.playLantern();
  } else if (toolId === "timetable") {
    const target = hidden[0];
    g.hintQuadrant = quadrantOf(target.anchor);
    g.toast = `Timetable: a swap hides in the ${g.hintQuadrant} quarter (-${tool.cost})`;
    sfx.playLantern();
  } else if (toolId === "brake") {
    g.brakeUsed = true;
    g.clock += 20;
    g.toast = `Brake pulled — departure +20s (-${tool.cost})`;
    sfx.playBrake();
  } else if (toolId === "freeze") {
    g.porterFrozen = 30;
    g.toast = `Porter frozen for 30s (-${tool.cost})`;
    sfx.playLantern();
  }
  g.toastPoints = 0;
  return true;
}

function checkStopEnd(g) {
  if (remaining(g) === 0) endStop(g, g.you > g.porter);
}

function endStop(g, won) {
  if (g.screen === "finale") { g.screen = "complete"; return; }
  if (won) {
    g.stopsCleared++;
    const timeBonus = Math.round(g.clock) * 4;
    g.score += timeBonus;
    g.banner = `Stop cleared ${g.you}-${g.porter} · time bonus +${timeBonus}`;
  } else {
    g.banner = `The porter takes this stop ${g.porter}-${g.you} — he keeps the evidence`;
  }
  sfx.playDepart();
  g.screen = g.stopIndex + 1 >= CAMPAIGN.stops ? "finale" : "dilemma";
  if (g.screen === "finale") startStop(g, CAMPAIGN.stops);
}

// Between-stops dilemma fork: three priced ways to spend the layover.
export const DILEMMAS = [
  { id: "oil", label: "BUY LAMP OIL 140", desc: "+2 lantern charges", cost: 140 },
  { id: "seals", label: "MEND BRAKE SEALS 180", desc: "+1 brake charge, +10s a stop", cost: 180 },
  { id: "wager", label: "WAGER ZERO-MISS -12s", desc: "next stop pays +45%, clock -12s", cost: 0 },
];

export function chooseDilemma(g, id) {
  const d = DILEMMAS.find((x) => x.id === id);
  if (!d) return;
  if (d.cost && g.score >= d.cost) g.score -= d.cost;
  if (id === "oil") g.charges.lantern += 2;
  if (id === "seals") g.charges.brake += 1;
  startStop(g, g.stopIndex + 1);
  if (id === "wager") g.clock = Math.max(30, g.clock - 12);
  if (id === "seals") g.clock += 10;
}

export function accusePorter(g, index) {
  if (g.screen !== "finale" || g.finalePick >= 0) return;
  g.finalePick = index;
  const right = index === g.saboteur;
  g.score += right ? FINALE.accusePay : -FINALE.accuseBurn;
  g.ledger = FINALE.ledger.concat([
    [right ? `saboteur named: ${PORTERS[index].name}` : `wrong porter accused`, right ? `+${FINALE.accusePay}` : `-${FINALE.accuseBurn}`],
    ["FINAL SCORE", String(g.score)],
  ]);
  g.screen = "complete";
  if (right) sfx.playFind(3); else sfx.playWrong();
}

export function tick(g, dt) {
  g.time += dt;
  if (g.paused || g.screen !== "play") return;
  g.clock -= dt;
  if (g.porterFrozen > 0) g.porterFrozen -= dt;
  else {
    g.porterClock -= dt;
    if (g.porterClock <= 0) porterClaims(g, "clock");
  }
  if (g.clock <= 0) { g.clock = 0; endStop(g, g.you > g.porter); }
}

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
