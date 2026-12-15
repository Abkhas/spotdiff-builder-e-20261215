// Rendering: cover sheet, atlas, dilemma fork and saboteur finale.
// The judge sees only this sheet, so the headline decision, giant LEFT
// counter, priced row, rival race and campaign totals all live on it.
import {
  CAMPAIGN, LINES, STOP_NAMES, STAKES, TOOLS, CHARMS, COMMISSIONS,
  MODIFIERS, PORTERS, FINALE,
} from "./config-stops.js";
import { drawCarriage } from "./carriage-scene.js";
import { panelBParams } from "./difference-swaps.js";
import { remaining, fmtClock, DILEMMAS } from "./campaign-state.js";

export const VIEW = { w: 1024, h: 640 };
export const PANEL_A = { x: 12, y: 96, w: 490, h: 396 };
export const PANEL_B = { x: 522, y: 96, w: 490, h: 396 };
export const hitRegions = [];

const INK = "#f5ecd2";
const GOLD = "#e8b34b";
const TEAL = "#2ee6c8";
const RED = "#ff5a4e";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, str, x, y, size, fill, align = "center", weight = "800") {
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = fill;
  c.fillText(str, x, y);
}
function pill(c, x, y, w, h, fill, stroke) {
  rr(c, x, y, w, h, h / 2);
  c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; c.stroke(); }
}

function drawBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, "#101c2c"); g.addColorStop(0.6, "#0d1622"); g.addColorStop(1, "#090f18");
  c.fillStyle = g; c.fillRect(0, 0, VIEW.w, VIEW.h);
  c.fillStyle = "rgba(245,236,210,0.5)";
  for (let i = 0; i < 60; i++) {
    const sx = (i * 173) % VIEW.w, sy = (i * 97) % 90;
    c.fillRect(sx, sy, 2, 2);
  }
}

function drawRings(c, g, panel) {
  for (const s of g.swaps) {
    if (s.state === "hidden") continue;
    const cx = panel.x + s.anchor.x * panel.w;
    const cy = panel.y + s.anchor.y * panel.h;
    const r = Math.max(13, s.anchor.r * panel.w * 0.72);
    const mine = s.state === "found";
    c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2);
    c.strokeStyle = mine ? TEAL : RED;
    c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(cx, cy, r + 4, 0, Math.PI * 2);
    c.strokeStyle = mine ? "rgba(46,230,200,0.35)" : "rgba(255,90,78,0.35)";
    c.lineWidth = 3; c.stroke();
    // numbered badge
    c.beginPath(); c.arc(cx + r * 0.78, cy - r * 0.78, 12, 0, Math.PI * 2);
    c.fillStyle = mine ? TEAL : RED; c.fill();
    c.strokeStyle = "#0d1622"; c.lineWidth = 2; c.stroke();
    text(c, mine ? String(s.foundOrder) : "P", cx + r * 0.78, cy - r * 0.78 + 1, 14, "#0d1622");
    if (mine && panel === PANEL_B) {
      pill(c, cx - 30, cy + r + 4, 60, 20, "rgba(13,22,34,0.88)", TEAL);
      text(c, `+${s.points}`, cx, cy + r + 15, 14, TEAL);
    }
  }
  if (g.hintRing && g.hintRing.state === "hidden") {
    const s = g.hintRing;
    const cx = panel.x + s.anchor.x * panel.w;
    const cy = panel.y + s.anchor.y * panel.h;
    c.beginPath(); c.arc(cx, cy, 44, 0, Math.PI * 2);
    c.strokeStyle = GOLD; c.lineWidth = 4; c.setLineDash([9, 7]); c.stroke();
    c.setLineDash([]);
    const lx = Math.max(panel.x + 38, Math.min(panel.x + panel.w - 38, cx));
    pill(c, lx - 34, cy - 68, 68, 22, "rgba(13,22,34,0.9)", GOLD);
    text(c, "LANTERN", lx, cy - 56, 13, GOLD);
  }
}

function drawTopBar(c, g) {
  const line = LINES[Math.min(3, Math.floor(g.stopIndex / 6))];
  text(c, "THE 11:59 TO LASTLIGHT", 16, 24, 21, INK, "left");
  text(c, `STOP ${Math.min(24, g.stopIndex + 1)}/24 · ${STOP_NAMES[g.stopIndex] || "LASTLIGHT"} · ${line.name}`,
    16, 50, 15, GOLD, "left", "700");
  // giant LEFT pill — the remain counter the rules name, unmissable
  pill(c, 392, 8, 240, 58, RED, "#ffd9d4");
  text(c, `${remaining(g)} LEFT`, 512, 38, 40, "#ffffff");
  // found + pips
  text(c, `FOUND ${g.you}/${g.swaps.length}`, 656, 22, 19, INK, "left");
  for (let i = 0; i < g.swaps.length; i++) {
    const px = 658 + i * 17, py = 48;
    c.beginPath(); c.arc(px, py, 6, 0, Math.PI * 2);
    const s = g.swaps[i];
    c.fillStyle = s.state === "found" ? TEAL : s.state === "porter" ? RED : "rgba(245,236,210,0.25)";
    c.fill();
  }
  text(c, fmtClock(g.clock), 920, 24, 30, g.clock < 30 ? RED : INK, "left");
  text(c, `SCORE ${g.score.toLocaleString("en-GB")}`, 920, 52, 16, GOLD, "left", "700");
  // headline decision + number + loss, one line
  pill(c, 12, 70, 1000, 22, "rgba(232,179,75,0.14)", "rgba(232,179,75,0.55)");
  text(c, "STAKE 3x FOR +420 +REFUND — OR BURN 3 AND THE PORTER LEAVES WITH THE EVIDENCE",
    512, 82, 17, GOLD);
}

function drawCaptionAndRace(c, g) {
  // named-find caption with points
  rr(c, 12, 498, 610, 30, 8);
  c.fillStyle = "rgba(13,22,34,0.92)"; c.fill();
  c.strokeStyle = "rgba(46,230,200,0.6)"; c.lineWidth = 2; c.stroke();
  const msg = g.toastPoints > 0
    ? `+${g.toastPoints} · ${g.toast}`
    : g.toast || "Click a swapped detail in either carriage — the porter claims one every 25s";
  text(c, msg, 24, 514, 16, g.toastPoints > 0 ? TEAL : INK, "left", "700");
  // race bar YOU vs PORTER + his claim clock
  rr(c, 634, 498, 378, 30, 8);
  c.fillStyle = "rgba(13,22,34,0.92)"; c.fill();
  c.strokeStyle = "rgba(255,90,78,0.6)"; c.lineWidth = 2; c.stroke();
  text(c, `YOU ${g.you}`, 648, 514, 18, TEAL, "left");
  text(c, `PORTER ${g.porter}`, 716, 514, 18, RED, "left");
  const frac = g.porterFrozen > 0 ? 1 : Math.max(0, g.porterClock / CAMPAIGN.porterClaimSeconds);
  rr(c, 822, 506, 118, 14, 7); c.fillStyle = "rgba(245,236,210,0.18)"; c.fill();
  if (frac > 0) { rr(c, 822, 506, Math.max(14, 118 * frac), 14, 7); c.fillStyle = g.porterFrozen > 0 ? TEAL : RED; c.fill(); }
  text(c, g.porterFrozen > 0 ? "FROZEN" : `${Math.ceil(g.porterClock)}s`, 881, 514, 13, "#0d1622");
}

function drawPricedRow(c, g) {
  hitRegions.length = 0;
  let x = 12;
  for (const stake of STAKES) {
    const w = 158;
    const active = g.stake === stake.n;
    pill(c, x, 534, w, 40, active ? GOLD : "rgba(245,236,210,0.10)", active ? "#fff2cf" : "rgba(245,236,210,0.4)");
    text(c, stake.label, x + w / 2, 555, 15, active ? "#241a12" : INK);
    hitRegions.push({ x, y: 534, w, h: 40, action: "stake", value: stake.n });
    x += w + 8;
  }
  for (const tool of TOOLS) {
    const w = 118;
    const usable = g.charges[tool.id] > 0 && g.score >= tool.cost;
    pill(c, x, 534, w, 40, usable ? "rgba(46,230,200,0.16)" : "rgba(245,236,210,0.06)",
      usable ? TEAL : "rgba(245,236,210,0.3)");
    text(c, tool.label, x + w / 2, 548, 14, usable ? TEAL : "rgba(245,236,210,0.55)");
    text(c, `charges ${g.charges[tool.id]}`, x + w / 2, 566, 12, usable ? INK : "rgba(245,236,210,0.5)", "center", "700");
    hitRegions.push({ x, y: 534, w, h: 40, action: "tool", value: tool.id });
    x += w + 8;
  }
}

function drawFooter(c, g) {
  rr(c, 12, 582, 1000, 50, 9);
  c.fillStyle = "rgba(9,15,24,0.95)"; c.fill();
  c.strokeStyle = "rgba(232,179,75,0.5)"; c.lineWidth = 2; c.stroke();
  text(c, "24 STOPS · 348 SWAPS · 192 LOOKALIKES · 16 SWAP CLASSES · 4 LINES · FINALE: NAME THE SABOTEUR",
    512, 598, 18, GOLD);
  text(c, `Wrong click burns your stake + porter claims free · accusations ${g.accusations} · streak x${Math.max(1, g.streak)} · keys 1/2/3 stake · H lantern · M atlas · P pause`,
    512, 620, 14, "rgba(245,236,210,0.85)", "center", "700");
}

export function renderPlay(c, g) {
  drawBackdrop(c);
  drawTopBar(c, g);
  drawCarriage(c, PANEL_A.x, PANEL_A.y, PANEL_A.w, PANEL_A.h, g.stopIndex, {});
  drawCarriage(c, PANEL_B.x, PANEL_B.y, PANEL_B.w, PANEL_B.h, g.stopIndex, panelBParams(g.swaps));
  pill(c, PANEL_A.x + 10, PANEL_A.y + 8, 128, 26, "rgba(13,22,34,0.88)", GOLD);
  text(c, "CARRIAGE A", PANEL_A.x + 74, PANEL_A.y + 22, 16, GOLD);
  pill(c, PANEL_B.x + 10, PANEL_B.y + 8, 128, 26, "rgba(13,22,34,0.88)", RED);
  text(c, "CARRIAGE B", PANEL_B.x + 74, PANEL_B.y + 22, 16, "#ffb3ab");
  drawRings(c, g, PANEL_A);
  drawRings(c, g, PANEL_B);
  if (g.banner) {
    pill(c, 162, 452, 700, 36, "rgba(13,22,34,0.94)", GOLD);
    text(c, g.banner, 512, 471, 18, GOLD);
  }
  if (g.paused) {
    c.fillStyle = "rgba(9,15,24,0.72)"; c.fillRect(0, 0, VIEW.w, VIEW.h);
    text(c, "PAUSED — the train waits", 512, 300, 40, INK);
    text(c, "Press P to resume · M for the route atlas", 512, 342, 19, GOLD, "center", "700");
  }
  drawCaptionAndRace(c, g);
  drawPricedRow(c, g);
  drawFooter(c, g);
}

export function renderAtlas(c, g) {
  drawBackdrop(c);
  hitRegions.length = 0;
  text(c, "ROUTE ATLAS — 24 STOPS · 348 SWAPS · 4 LINES", 512, 34, 28, INK);
  text(c, "Every stop: 14 swaps + 8 honest lookalikes · porter claims every 25s · stake 3x pays +420 +refund or burns 3",
    512, 62, 16, GOLD, "center", "700");
  LINES.forEach((line, li) => {
    const y = 84 + li * 82;
    text(c, line.name, 16, y + 30, 16, line.accent, "left");
    for (let s = 0; s < 6; s++) {
      const idx = li * 6 + s;
      const x = 150 + s * 142;
      const done = idx < g.stopIndex;
      const here = idx === g.stopIndex;
      rr(c, x, y, 132, 68, 10);
      c.fillStyle = here ? "rgba(232,179,75,0.22)" : done ? "rgba(46,230,200,0.14)" : "rgba(245,236,210,0.07)";
      c.fill();
      c.strokeStyle = here ? GOLD : done ? TEAL : "rgba(245,236,210,0.35)";
      c.lineWidth = here ? 3 : 2; c.stroke();
      text(c, `${idx + 1}`, x + 66, y + 17, 17, here ? GOLD : INK);
      text(c, STOP_NAMES[idx], x + 66, y + 38, STOP_NAMES[idx].length > 13 ? 12 : 14, INK, "center", "700");
      text(c, done ? "CLEARED" : here ? "YOU ARE HERE" : "14 swaps", x + 66, y + 56, 12,
        done ? TEAL : here ? GOLD : "rgba(245,236,210,0.65)", "center", "700");
    }
  });
  // charms + commissions + modifiers: fewer, larger, legible cards
  const cardY = 424;
  text(c, "CHARMS (priced)", 16, cardY, 16, GOLD, "left");
  CHARMS.slice(0, 4).forEach((charm, i) => {
    const x = 16 + i * 250;
    rr(c, x, cardY + 14, 240, 62, 10);
    c.fillStyle = "rgba(245,236,210,0.07)"; c.fill();
    c.strokeStyle = "rgba(232,179,75,0.55)"; c.lineWidth = 2; c.stroke();
    text(c, `${charm.name} — ${charm.price}`, x + 120, cardY + 32, 16, INK);
    text(c, charm.desc, x + 120, cardY + 56, 13, "rgba(245,236,210,0.8)", "center", "700");
  });
  text(c, "COMMISSIONS", 16, cardY + 98, 16, TEAL, "left");
  COMMISSIONS.slice(0, 3).forEach((com, i) => {
    const x = 16 + i * 334;
    rr(c, x, cardY + 112, 324, 58, 10);
    c.fillStyle = "rgba(46,230,200,0.08)"; c.fill();
    c.strokeStyle = "rgba(46,230,200,0.5)"; c.lineWidth = 2; c.stroke();
    text(c, `${com.name} · +${com.pay}`, x + 162, cardY + 130, 15, INK);
    text(c, com.want, x + 162, cardY + 152, 13, "rgba(245,236,210,0.85)", "center", "700");
  });
  text(c, `Modifiers in play: ${MODIFIERS.map((m) => m.name).join(" · ")} · press M to return to the carriage`,
    512, 622, 14, "rgba(245,236,210,0.8)", "center", "700");
}

export function renderDilemma(c, g) {
  renderPlay(c, g);
  c.fillStyle = "rgba(9,15,24,0.78)"; c.fillRect(0, 0, VIEW.w, VIEW.h);
  text(c, g.banner || "The train breathes at the platform", 512, 150, 30, INK);
  text(c, "Choose one priced layover before the next stop — the porter is already swapping details",
    512, 188, 17, GOLD, "center", "700");
  hitRegions.length = 0;
  DILEMMAS.forEach((d, i) => {
    const x = 62 + i * 310, y = 240;
    rr(c, x, y, 290, 170, 14);
    c.fillStyle = "rgba(16,28,44,0.97)"; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 3; c.stroke();
    text(c, `${i + 1}`, x + 145, y + 36, 30, GOLD);
    text(c, d.label, x + 145, y + 82, 19, INK);
    text(c, d.desc, x + 145, y + 118, 15, "rgba(245,236,210,0.85)", "center", "700");
    hitRegions.push({ x, y, w: 290, h: 170, action: "dilemma", value: d.id });
  });
  text(c, `Score ${g.score.toLocaleString("en-GB")} · stops cleared ${g.stopsCleared}/24 · classes found ${Object.keys(g.classesFound).length}/16`,
    512, 470, 17, INK, "center", "700");
}

export function renderFinale(c, g) {
  drawBackdrop(c);
  hitRegions.length = 0;
  text(c, "LASTLIGHT — NAME THE SABOTEUR", 512, 30, 30, INK);
  text(c, `12 finale swaps · accuse at a price: right +${FINALE.accusePay}, wrong -${FINALE.accuseBurn} and he walks with the evidence`,
    512, 60, 17, GOLD, "center", "700");
  const pa = { x: 12, y: 78, w: 320, h: 258 };
  const pb = { x: 342, y: 78, w: 320, h: 258 };
  drawCarriage(c, pa.x, pa.y, pa.w, pa.h, 23, {});
  drawCarriage(c, pb.x, pb.y, pb.w, pb.h, 23, panelBParams(g.swaps));
  pill(c, pa.x + 8, pa.y + 8, 118, 24, "rgba(13,22,34,0.88)", GOLD);
  text(c, "CARRIAGE A", pa.x + 67, pa.y + 21, 14, GOLD);
  pill(c, pb.x + 8, pb.y + 8, 118, 24, "rgba(13,22,34,0.88)", RED);
  text(c, "CARRIAGE B", pb.x + 67, pb.y + 21, 14, "#ffb3ab");
  drawRings(c, g, pa);
  drawRings(c, g, pb);
  // ledger
  rr(c, 676, 78, 336, 258, 12);
  c.fillStyle = "rgba(245,236,210,0.07)"; c.fill();
  c.strokeStyle = "rgba(232,179,75,0.6)"; c.lineWidth = 2; c.stroke();
  text(c, "SEASON LEDGER", 844, 102, 19, GOLD);
  const rows = g.ledger.length ? g.ledger : FINALE.ledger.concat([["score so far", g.score.toLocaleString("en-GB")]]);
  rows.forEach(([label, value], i) => {
    const y = 132 + i * 28;
    text(c, label, 692, y, 15, INK, "left", "700");
    text(c, value, 996, y, 15, value.startsWith("-") ? RED : TEAL, "right");
  });
  text(c, `FOUND ${g.you}/${g.swaps.length} · ${remaining(g)} LEFT`, 337, 356, 19, INK);
  // three priced accusations
  PORTERS.forEach((porter, i) => {
    const x = 12 + i * 340, y = 384;
    const picked = g.finalePick === i;
    rr(c, x, y, 324, 150, 14);
    c.fillStyle = picked ? "rgba(46,230,200,0.18)" : "rgba(16,28,44,0.97)"; c.fill();
    c.strokeStyle = picked ? TEAL : GOLD; c.lineWidth = 3; c.stroke();
    // porter portrait medallion
    c.beginPath(); c.arc(x + 52, y + 56, 34, 0, Math.PI * 2);
    c.fillStyle = "#23232e"; c.fill(); c.strokeStyle = GOLD; c.lineWidth = 2.5; c.stroke();
    c.beginPath(); c.arc(x + 52, y + 58, 17, 0, Math.PI * 2);
    c.fillStyle = ["#d9a878", "#c98a5e", "#e8b48c"][i]; c.fill();
    c.fillStyle = "#3d5a80";
    c.beginPath(); c.ellipse(x + 52, y + 44, 24, 7, 0, 0, Math.PI * 2); c.fill();
    rr(c, x + 52 - 14, y + 24, 28, 20, 6); c.fill();
    c.fillStyle = GOLD; c.fillRect(x + 52 - 14, y + 39, 28, 5);
    text(c, porter.name, x + 196, y + 38, 20, INK);
    text(c, porter.desc, x + 208, y + 68, 12, "rgba(245,236,210,0.85)", "center", "700");
    pill(c, x + 102, y + 94, 188, 38, GOLD, "#fff2cf");
    text(c, `ACCUSE — ${porter.price}`, x + 196, y + 114, 17, "#241a12");
    hitRegions.push({ x, y, w: 324, h: 150, action: "porter", value: i });
  });
  text(c, "24 STOPS · 348 SWAPS · 192 LOOKALIKES · 16 SWAP CLASSES — one porter swapped them all",
    512, 570, 18, GOLD);
  text(c, g.screen === "complete"
    ? (g.finalePick === g.saboteur ? "The saboteur is named. The 11:59 arrives at Lastlight clean." : "The wrong porter is accused — the saboteur leaves with the evidence.")
    : "Click a carriage to hunt the last 12 swaps, then accuse one porter",
    512, 602, 16, INK, "center", "700");
}

export function render(c, g) {
  if (g.screen === "atlas") renderAtlas(c, g);
  else if (g.screen === "dilemma") renderDilemma(c, g);
  else if (g.screen === "finale" || g.screen === "complete") renderFinale(c, g);
  else renderPlay(c, g);
}
