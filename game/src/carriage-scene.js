// The carriage painter. One function draws both panels from the same code;
// panel B differs only through the swap-parameter object, so the twins can
// never drift. A lamplit night-train carriage: luggage rack, arched windows
// with passing country, seated passengers, tea table, route map, porter.
import { LINES, STOP_NAMES, STOP_SCENERY } from "./config-stops.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.stroke();
}
function text(c, str, x, y, size, fill, align = "center", weight = "700") {
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle"; c.fillStyle = fill;
  c.fillText(str, x, y);
}

const STARS = [
  [0.10, 0.33], [0.16, 0.30], [0.24, 0.35], [0.27, 0.42], [0.13, 0.44],
  [0.38, 0.32], [0.46, 0.38], [0.53, 0.31], [0.63, 0.33], [0.68, 0.44],
  [0.77, 0.30], [0.20, 0.38], [0.42, 0.45], [0.58, 0.42],
];

function drawWindowScenery(c, X, Y, W, H, pal, scenery, p, stopIndex) {
  const wins = [[0.07, 0.29], [0.34, 0.56], [0.60, 0.80]];
  for (const [x0, x1] of wins) {
    const wx = X(x0), ww = X(x1) - X(x0), wy = Y(0.28), wh = Y(0.56) - Y(0.28);
    c.save();
    c.beginPath();
    c.moveTo(wx, wy + wh);
    c.lineTo(wx, wy + ww * 0.45);
    c.quadraticCurveTo(wx + ww / 2, wy - ww * 0.18, wx + ww, wy + ww * 0.45);
    c.lineTo(wx + ww, wy + wh);
    c.closePath(); c.clip();
    const sky = c.createLinearGradient(0, wy, 0, wy + wh);
    sky.addColorStop(0, pal.sky); sky.addColorStop(1, "#2c4a63");
    c.fillStyle = sky; c.fillRect(wx, wy - 20, ww, wh + 40);
    // stars (one is a swap)
    for (const [sx, sy] of STARS) {
      if (sx < x0 || sx > x1) continue;
      if (p.star && Math.abs(sx - 0.24) < 0.01) continue;
      circ(c, X(sx), Y(sy), 1.8, "#f5ecd2");
    }
    // moon in the right window (swells as a swap)
    if (x0 === 0.60) {
      const mr = p.moon ? 21 : 13;
      circ(c, X(0.72), Y(0.36), mr + 7, "rgba(245,236,210,0.18)");
      circ(c, X(0.72), Y(0.36), mr, "#f5ecd2");
      circ(c, X(0.72) - mr * 0.35, Y(0.36) - mr * 0.2, mr * 0.22, "#ddd2b2");
      circ(c, X(0.72) + mr * 0.3, Y(0.36) + mr * 0.35, mr * 0.16, "#ddd2b2");
    }
    const horizon = wy + wh * 0.72;
    if (scenery === "snow" || scenery === "pines") {
      c.fillStyle = scenery === "snow" ? "#cfd9e8" : "#1d3a2e";
      c.beginPath(); c.moveTo(wx, horizon + 18);
      c.quadraticCurveTo(wx + ww * 0.4, horizon - 14, wx + ww, horizon + 10);
      c.lineTo(wx + ww, wy + wh); c.lineTo(wx, wy + wh); c.fill();
      for (let i = 0; i < 5; i++) {
        const tx = wx + ww * (0.12 + i * 0.19), th = 34 + (i % 3) * 10;
        c.fillStyle = "#16301f";
        c.beginPath();
        c.moveTo(tx, horizon - th); c.lineTo(tx - 11, horizon + 8); c.lineTo(tx + 11, horizon + 8);
        c.closePath(); c.fill();
        if (scenery === "snow") { c.fillStyle = "#eef3fb"; c.fillRect(tx - 6, horizon - th + 12, 12, 4); }
      }
    } else if (scenery === "coast") {
      c.fillStyle = "#14344d"; c.fillRect(wx, horizon - 6, ww, wh);
      c.strokeStyle = "rgba(190,225,235,0.55)"; c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        for (let s = 0; s <= 20; s++) {
          const px = wx + (ww * s) / 20;
          const py = horizon + 6 + i * 11 + Math.sin(s * 1.4 + i) * 2.5;
          s === 0 ? c.moveTo(px, py) : c.lineTo(px, py);
        }
        c.stroke();
      }
      if (x0 === 0.07) { // lighthouse
        c.fillStyle = "#e8e0cc"; c.fillRect(wx + 14, horizon - 44, 13, 46);
        c.fillStyle = "#a63d40"; c.fillRect(wx + 14, horizon - 34, 13, 8); c.fillRect(wx + 14, horizon - 18, 13, 8);
        circ(c, wx + 20, horizon - 48, 5, "#ffd977");
      }
    } else if (scenery === "desert") {
      c.fillStyle = "#8a5f36";
      c.beginPath(); c.moveTo(wx, horizon + 16);
      c.quadraticCurveTo(wx + ww * 0.5, horizon - 20, wx + ww, horizon + 14);
      c.lineTo(wx + ww, wy + wh); c.lineTo(wx, wy + wh); c.fill();
      c.strokeStyle = "#2e5a3a"; c.lineWidth = 6; c.lineCap = "round";
      const cx = wx + ww * 0.72;
      line(c, cx, horizon + 12, cx, horizon - 26, "#2e5a3a", 7);
      line(c, cx, horizon - 12, cx - 13, horizon - 12, "#2e5a3a", 6);
      line(c, cx - 13, horizon - 12, cx - 13, horizon - 24, "#2e5a3a", 6);
    } else if (scenery === "market") {
      for (let i = 0; i < 3; i++) {
        const sx = wx + 6 + i * (ww / 3);
        c.fillStyle = ["#7a2e35", "#275e63", "#8a5a2b"][i];
        c.beginPath(); c.moveTo(sx, horizon - 8); c.lineTo(sx + ww / 6, horizon - 30);
        c.lineTo(sx + ww / 3 - 4, horizon - 8); c.closePath(); c.fill();
        c.fillStyle = "#ffd977"; c.fillRect(sx + 8, horizon - 4, ww / 3 - 20, 16);
      }
      c.fillStyle = "#241a12"; c.fillRect(wx, horizon + 14, ww, wh);
    } else { // hills / village
      c.fillStyle = "#1d3a2e";
      c.beginPath(); c.moveTo(wx, horizon + 14);
      c.quadraticCurveTo(wx + ww * 0.35, horizon - 22, wx + ww * 0.7, horizon + 2);
      c.quadraticCurveTo(wx + ww * 0.9, horizon - 10, wx + ww, horizon + 8);
      c.lineTo(wx + ww, wy + wh); c.lineTo(wx, wy + wh); c.fill();
      if (scenery === "village") {
        for (let i = 0; i < 3; i++) {
          const hx = wx + 10 + i * (ww / 3), hy = horizon - 2 + (i % 2) * 8;
          c.fillStyle = "#101c26"; c.fillRect(hx, hy - 16, 30, 20);
          c.beginPath(); c.moveTo(hx - 3, hy - 16); c.lineTo(hx + 15, hy - 28); c.lineTo(hx + 33, hy - 16); c.fill();
          c.fillStyle = "#ffd977"; c.fillRect(hx + 6, hy - 10, 6, 7); c.fillRect(hx + 18, hy - 10, 6, 7);
        }
      }
    }
    // window frame + mullion + glass sheen
    c.restore();
    c.strokeStyle = pal.trim; c.lineWidth = 5;
    c.beginPath();
    c.moveTo(wx, wy + wh); c.lineTo(wx, wy + ww * 0.45);
    c.quadraticCurveTo(wx + ww / 2, wy - ww * 0.18, wx + ww, wy + ww * 0.45);
    c.lineTo(wx + ww, wy + wh); c.closePath(); c.stroke();
    line(c, wx + ww / 2, wy + 6, wx + ww / 2, wy + wh, pal.trim, 3);
    line(c, wx, wy + wh * 0.55, wx + ww, wy + wh * 0.55, pal.trim, 3);
  }
  // curtains on the left window (tie is a swap)
  const cx = X(0.07), cy = Y(0.28);
  c.fillStyle = pal.curtain;
  c.beginPath(); c.moveTo(cx, cy + 8); c.lineTo(cx + 30, cy + 8);
  c.quadraticCurveTo(cx + 8, Y(0.44), cx + 22, Y(0.56)); c.lineTo(cx, Y(0.56)); c.fill();
  c.beginPath(); c.moveTo(X(0.29), cy + 8); c.lineTo(X(0.29) - 30, cy + 8);
  c.quadraticCurveTo(X(0.29) - 8, Y(0.44), X(0.29) - 22, Y(0.56)); c.lineTo(X(0.29), Y(0.56)); c.fill();
  if (!p.curtain) {
    circ(c, X(0.055) + 14, Y(0.44), 6, pal.trim);
    line(c, X(0.055) + 8, Y(0.44), X(0.055) + 20, Y(0.44), "#f5ecd2", 3);
  } else {
    line(c, X(0.055) + 12, Y(0.44), X(0.055) + 20, Y(0.53), pal.trim, 3);
  }
}

function drawSuitcase(c, x, y, w, h, body, stripeAt, tagText) {
  rr(c, x, y, w, h, 7); c.fillStyle = body; c.fill();
  c.strokeStyle = "rgba(0,0,0,0.45)"; c.lineWidth = 2; c.stroke();
  c.fillStyle = "#e8b34b"; c.fillRect(x + w * stripeAt, y, 9, h);
  c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(x, y + h * 0.45, w, 3);
  rr(c, x + w * 0.38, y - 9, w * 0.24, 11, 5);
  c.strokeStyle = "#3a2a18"; c.lineWidth = 4; c.stroke();
  if (tagText) {
    rr(c, x + w * 0.62, y + h * 0.52, 40, 24, 3);
    c.fillStyle = "#f5ecd2"; c.fill(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 1.5; c.stroke();
    text(c, tagText, x + w * 0.62 + 20, y + h * 0.52 + 12, 15, "#5a3a1a", "center", "800");
  }
}

function drawPassenger(c, X, Y, cx, opts) {
  const headY = Y(opts.headY), headR = 19;
  // coat / shoulders
  c.fillStyle = opts.coat;
  c.beginPath();
  c.moveTo(X(cx) - 34, Y(0.80));
  c.quadraticCurveTo(X(cx) - 36, headY + 26, X(cx) - 14, headY + 16);
  c.lineTo(X(cx) + 14, headY + 16);
  c.quadraticCurveTo(X(cx) + 36, headY + 26, X(cx) + 34, Y(0.80));
  c.closePath(); c.fill();
  if (opts.scarf) {
    c.fillStyle = opts.scarf;
    rr(c, X(cx) - 17, headY + 14, 34, 13, 6); c.fill();
    c.fillRect(X(cx) + 6, headY + 24, 11, 30);
  }
  circ(c, X(cx), headY, headR, opts.skin);
  // hair / hat
  if (opts.hat === "feather") {
    c.fillStyle = "#3d2c4a";
    c.beginPath(); c.ellipse(X(cx), headY - 12, 30, 8, 0, 0, Math.PI * 2); c.fill();
    rr(c, X(cx) - 17, headY - 34, 34, 24, 8); c.fill();
    c.fillStyle = "#c9973f"; c.fillRect(X(cx) - 17, headY - 16, 34, 6);
    if (opts.feather) {
      c.strokeStyle = "#2ee6c8"; c.lineWidth = 8; c.lineCap = "round";
      c.beginPath(); c.moveTo(X(cx) + 12, headY - 28);
      c.quadraticCurveTo(X(cx) + 42, headY - 58, X(cx) + 36, headY - 86); c.stroke();
      c.strokeStyle = "#e8b34b"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(X(cx) + 12, headY - 28);
      c.quadraticCurveTo(X(cx) + 34, headY - 52, X(cx) + 30, headY - 76); c.stroke();
    }
  } else if (opts.hat === "cap") {
    c.fillStyle = "#275e63";
    c.beginPath(); c.arc(X(cx), headY - 4, headR, Math.PI, 0); c.fill();
    c.fillRect(X(cx) - headR, headY - 6, headR * 2 + 12, 6);
  } else {
    c.fillStyle = opts.hair;
    c.beginPath(); c.arc(X(cx), headY - 3, headR, Math.PI * 1.02, Math.PI * 1.98); c.fill();
    circ(c, X(cx) - headR + 2, headY + 6, 8, opts.hair);
    circ(c, X(cx) + headR - 2, headY + 6, 8, opts.hair);
  }
  // calm closed eyes + smile
  c.strokeStyle = "#4a3423"; c.lineWidth = 2; c.lineCap = "round";
  line(c, X(cx) - 10, headY + 1, X(cx) - 3, headY + 1, "#4a3423", 2);
  line(c, X(cx) + 3, headY + 1, X(cx) + 10, headY + 1, "#4a3423", 2);
  c.beginPath(); c.arc(X(cx), headY + 6, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  circ(c, X(cx) - 12, headY + 7, 4, "rgba(220,120,110,0.5)");
  circ(c, X(cx) + 12, headY + 7, 4, "rgba(220,120,110,0.5)");
}

export function drawCarriage(c, x, y, w, h, stopIndex, p) {
  const lineIdx = Math.min(3, Math.floor(stopIndex / 6));
  const pal = LINES[lineIdx];
  const scenery = STOP_SCENERY[stopIndex] || "hills";
  const X = (u) => x + u * w;
  const Y = (v) => y + v * h;

  c.save();
  rr(c, x, y, w, h, 14); c.clip();
  const wall = c.createLinearGradient(0, y, 0, y + h);
  wall.addColorStop(0, pal.wall); wall.addColorStop(0.75, pal.wallDark); wall.addColorStop(1, "#241a12");
  c.fillStyle = wall; c.fillRect(x, y, w, h);
  // wall panelling
  c.strokeStyle = "rgba(255,235,200,0.10)"; c.lineWidth = 2;
  for (let i = 1; i < 8; i++) line(c, X(i / 8), y, X(i / 8), Y(0.90), "rgba(255,235,200,0.08)", 2);
  // ceiling arch + cornice
  c.fillStyle = "rgba(0,0,0,0.35)";
  c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + h * 0.10, x + w, y);
  c.lineTo(x + w, y); c.closePath(); c.fill();
  line(c, x, Y(0.055), x + w, Y(0.055), pal.trim, 3);

  drawWindowScenery(c, X, Y, w, h, pal, scenery, p, stopIndex);

  // destination board (one letter is a swap)
  const boardName = (STOP_NAMES[stopIndex] || "LASTLIGHT").toUpperCase();
  const shown = p.letter ? boardName.replace(/A/, "O").replace(/E/, "F") : boardName;
  rr(c, X(0.295), Y(0.285), X(0.705) - X(0.295), 30, 6);
  c.fillStyle = "#1c1410"; c.fill(); c.strokeStyle = pal.trim; c.lineWidth = 2.5; c.stroke();
  text(c, shown, X(0.50), Y(0.285) + 16, shown.length > 14 ? 13 : 18, "#f5ecd2", "center", "800");

  // luggage rack + suitcases (stripe + tag are swaps)
  line(c, X(0.03), Y(0.275), X(0.97), Y(0.275), pal.trim, 5);
  for (let i = 0; i < 12; i++) line(c, X(0.05 + i * 0.08), Y(0.275), X(0.05 + i * 0.08), Y(0.295), pal.trim, 3);
  drawSuitcase(c, X(0.07), Y(0.175), 118, 52, "#7a4a2b", 0.18, p.tag ? "9" : "7");
  drawSuitcase(c, X(0.335), Y(0.185), 104, 46, "#275e63", 0.62, null);
  drawSuitcase(c, X(0.71), Y(0.17), 124, 54, "#5a3a5e", p.stripe ? 0.62 : 0.30, "12");
  // hatbox + parcel on the rack
  circ(c, X(0.625), Y(0.235), 24, "#a63d40");
  c.strokeStyle = "#f5ecd2"; c.lineWidth = 3;
  line(c, X(0.625) - 24, Y(0.235), X(0.625) + 24, Y(0.235), "#f5ecd2", 3);
  rr(c, X(0.905), Y(0.20), 44, 36, 4); c.fillStyle = "#c9a86a"; c.fill();
  line(c, X(0.905) + 22, Y(0.20), X(0.905) + 22, Y(0.20) + 36, "#8a6a3a", 3);

  // hanging lamps (left shade colour is a swap)
  for (const [lx, isLeft] of [[0.16, true], [0.84, false]]) {
    line(c, X(lx), y, X(lx), Y(0.085), "#0d0d0d", 3);
    const shade = isLeft && p.lamp ? "#3d7a8a" : "#c94f4f";
    circ(c, X(lx), Y(0.13), 34, "rgba(255,205,110,0.20)");
    c.fillStyle = shade;
    c.beginPath(); c.moveTo(X(lx) - 24, Y(0.145)); c.lineTo(X(lx) - 10, Y(0.085));
    c.lineTo(X(lx) + 10, Y(0.085)); c.lineTo(X(lx) + 24, Y(0.145)); c.closePath(); c.fill();
    circ(c, X(lx), Y(0.15), 7, "#ffd977");
  }

  // carriage clock (hands + numeral are swaps)
  const clockX = X(0.50), clockY = Y(0.16), clockR = 34;
  circ(c, clockX, clockY, clockR + 6, pal.trim);
  circ(c, clockX, clockY, clockR, "#f5ecd2");
  const numerals = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    let label = n;
    if (p.numeral && n === "VII") label = "VI";
    if (p.numeral && n === "VI") label = "VII";
    text(c, label, clockX + Math.cos(a) * (clockR - 11), clockY + Math.sin(a) * (clockR - 11), 10, "#3a2a18", "center", "800");
  });
  const hourA = ((11.85 / 12) * Math.PI * 2) - Math.PI / 2 + (p.dial ? 0.55 : 0);
  const minA = ((57 / 60) * Math.PI * 2) - Math.PI / 2 + (p.dial ? -0.4 : 0);
  line(c, clockX, clockY, clockX + Math.cos(hourA) * 17, clockY + Math.sin(hourA) * 17, "#241a12", 5);
  line(c, clockX, clockY, clockX + Math.cos(minA) * 25, clockY + Math.sin(minA) * 25, "#241a12", 3.5);
  circ(c, clockX, clockY, 4, "#a63d40");

  // route map on the door (a station dot is a swap)
  rr(c, X(0.815), Y(0.31), X(0.975) - X(0.815), Y(0.55) - Y(0.31), 6);
  c.fillStyle = "#efe3c2"; c.fill(); c.strokeStyle = pal.trim; c.lineWidth = 3; c.stroke();
  text(c, "ROUTE", X(0.895), Y(0.335), 13, "#5a3a1a", "center", "800");
  const routePts = [[0.845, 0.50], [0.865, 0.44], [0.885, 0.47], [0.905, 0.40], [0.925, 0.43], [0.95, 0.37]];
  c.strokeStyle = "#7a2e35"; c.lineWidth = 3; c.beginPath();
  routePts.forEach(([rx, ry], i) => {
    const yy = p.dot && i === 3 ? ry + 0.045 : ry;
    i === 0 ? c.moveTo(X(rx), Y(yy)) : c.lineTo(X(rx), Y(yy));
  });
  c.stroke();
  routePts.forEach(([rx, ry], i) => {
    const yy = p.dot && i === 3 ? ry + 0.045 : ry;
    circ(c, X(rx), Y(yy), i === 5 ? 6 : 4.5, i === 5 ? "#c94f4f" : "#275e63");
  });
  text(c, "LASTLIGHT", X(0.895), Y(0.525), 11, "#5a3a1a", "center", "800");

  // bench seats (a button is a swap)
  for (const [sx0, sx1] of [[0.03, 0.47], [0.53, 0.82]]) {
    rr(c, X(sx0), Y(0.66), X(sx1) - X(sx0), Y(0.90) - Y(0.66), 10);
    c.fillStyle = pal.seat; c.fill();
    c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2; c.stroke();
    for (let i = 1; i < 4; i++) line(c, X(sx0 + (sx1 - sx0) * i / 4), Y(0.67), X(sx0 + (sx1 - sx0) * i / 4), Y(0.89), "rgba(0,0,0,0.25)", 2);
    rr(c, X(sx0) - 2, Y(0.82), X(sx1) - X(sx0) + 4, 16, 7);
    c.fillStyle = pal.seat; c.fill(); c.strokeStyle = pal.trim; c.lineWidth = 2; c.stroke();
  }
  // seat buttons
  for (const [bx, by] of [[0.115, 0.78], [0.24, 0.78], [0.37, 0.78], [0.62, 0.78], [0.74, 0.78]]) {
    if (p.button && bx === 0.115) continue;
    circ(c, X(bx), Y(by), 5, pal.trim);
    circ(c, X(bx), Y(by), 2, "#241a12");
  }

  // passengers
  drawPassenger(c, X, Y, 0.13, { headY: 0.60, coat: "#3d5a80", skin: "#e8b48c", hat: "cap" });
  drawPassenger(c, X, Y, 0.30, { headY: 0.575, coat: "#5a3a5e", skin: "#c98a5e", hat: "feather", feather: !p.feather });
  drawPassenger(c, X, Y, 0.665, {
    headY: 0.575, coat: "#275e63", skin: "#f0c8a0", hat: "hair", hair: "#3a2a18",
    scarf: p.scarf ? "#3d7a8a" : "#c94f4f",
  });

  // passenger props: newspaper (left) and knitting (right)
  rr(c, X(0.085), Y(0.665), 52, 40, 3); c.fillStyle = "#efe3c2"; c.fill();
  c.strokeStyle = "#8a6a3a"; c.lineWidth = 1.5; c.stroke();
  text(c, "NEWS", X(0.085) + 26, Y(0.665) + 11, 11, "#5a3a1a", "center", "800");
  for (let i = 0; i < 3; i++) line(c, X(0.085) + 7, Y(0.665) + 20 + i * 6, X(0.085) + 45, Y(0.665) + 20 + i * 6, "#9a8a6a", 2);
  circ(c, X(0.665), Y(0.70), 13, "#c96f4a");
  c.strokeStyle = "#f5ecd2"; c.lineWidth = 2;
  line(c, X(0.665) - 8, Y(0.70) - 16, X(0.665) + 10, Y(0.70) + 6, "#f5ecd2", 2.5);
  line(c, X(0.665) + 14, Y(0.70) - 14, X(0.665) - 4, Y(0.70) + 8, "#f5ecd2", 2.5);

  // tea table between the benches (cup handle is a swap)
  rr(c, X(0.36), Y(0.74), X(0.60) - X(0.36), 12, 5);
  c.fillStyle = "#5a3a1f"; c.fill(); c.strokeStyle = pal.trim; c.lineWidth = 2; c.stroke();
  line(c, X(0.40), Y(0.74) + 12, X(0.40), Y(0.90), "#3a2a18", 6);
  line(c, X(0.56), Y(0.74) + 12, X(0.56), Y(0.90), "#3a2a18", 6);
  // teapot
  circ(c, X(0.485), Y(0.705), 17, "#c9973f");
  c.fillStyle = "#c9973f";
  c.beginPath(); c.moveTo(X(0.485) + 14, Y(0.705)); c.lineTo(X(0.485) + 30, Y(0.685)); c.lineTo(X(0.485) + 16, Y(0.72)); c.fill();
  circ(c, X(0.485), Y(0.705) - 18, 5, "#8a6a3a");
  // two cups; the left cup's handle flips as a swap
  for (const [cupX, flip] of [[0.435, p.cup], [0.545, false]]) {
    rr(c, X(cupX) - 14, Y(0.70), 28, 17, 4);
    c.fillStyle = "#f5ecd2"; c.fill(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#7a4a2b"; c.fillRect(X(cupX) - 12, Y(0.70) + 2, 24, 5);
    c.strokeStyle = "#f5ecd2"; c.lineWidth = 4;
    c.beginPath();
    if (flip) c.arc(X(cupX) - 17, Y(0.70) + 8, 7, Math.PI * 0.5, Math.PI * 1.5);
    else c.arc(X(cupX) + 17, Y(0.70) + 8, 7, -Math.PI * 0.5, Math.PI * 0.5);
    c.stroke();
    // steam curl
    c.strokeStyle = "rgba(245,236,210,0.6)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(X(cupX), Y(0.70) - 4);
    c.quadraticCurveTo(X(cupX) + 5, Y(0.70) - 14, X(cupX), Y(0.70) - 24); c.stroke();
  }
  // open book on the right bench
  rr(c, X(0.71), Y(0.685), 58, 30, 4); c.fillStyle = "#efe3c2"; c.fill();
  c.strokeStyle = "#8a6a3a"; c.lineWidth = 1.5; c.stroke();
  line(c, X(0.71) + 29, Y(0.685), X(0.71) + 29, Y(0.685) + 30, "#8a6a3a", 2);
  for (let i = 0; i < 3; i++) {
    line(c, X(0.71) + 6, Y(0.685) + 8 + i * 7, X(0.71) + 24, Y(0.685) + 8 + i * 7, "#9a8a6a", 2);
    line(c, X(0.71) + 34, Y(0.685) + 8 + i * 7, X(0.71) + 52, Y(0.685) + 8 + i * 7, "#9a8a6a", 2);
  }

  // the carriage cat on the right bench (tail curl is a swap)
  const catX = X(0.60), catY = Y(0.86);
  c.fillStyle = "#4a4a58";
  c.beginPath(); c.ellipse(catX, catY, 30, 15, 0, 0, Math.PI * 2); c.fill();
  circ(c, catX - 28, catY - 10, 13, "#4a4a58");
  c.beginPath(); c.moveTo(catX - 38, catY - 18); c.lineTo(catX - 34, catY - 30); c.lineTo(catX - 28, catY - 19); c.fill();
  c.beginPath(); c.moveTo(catX - 24, catY - 20); c.lineTo(catX - 18, catY - 30); c.lineTo(catX - 15, catY - 18); c.fill();
  circ(c, catX - 32, catY - 11, 2.4, "#ffd977"); circ(c, catX - 24, catY - 11, 2.4, "#ffd977");
  c.strokeStyle = "#4a4a58"; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath();
  if (p.tail) { c.moveTo(catX + 26, catY); c.quadraticCurveTo(catX + 48, catY + 6, catX + 44, catY - 18); }
  else { c.moveTo(catX + 26, catY); c.quadraticCurveTo(catX + 50, catY - 8, catX + 40, catY - 30); }
  c.stroke();
  circ(c, catX - 28, catY - 2, 3, "#c94f4f"); // bell

  // the porter by the door, key ring in hand (key teeth are a swap)
  const px = X(0.905);
  c.fillStyle = "#23232e";
  c.beginPath(); c.moveTo(px - 26, Y(0.95)); c.lineTo(px - 20, Y(0.60));
  c.quadraticCurveTo(px, Y(0.555), px + 20, Y(0.60)); c.lineTo(px + 26, Y(0.95)); c.closePath(); c.fill();
  c.fillStyle = "#f5ecd2"; c.fillRect(px - 3, Y(0.60), 6, 52);
  for (let i = 0; i < 3; i++) circ(c, px, Y(0.625) + i * 16, 3, pal.trim);
  circ(c, px, Y(0.545), 17, "#d9a878");
  c.fillStyle = "#23232e";
  c.beginPath(); c.ellipse(px, Y(0.545) - 13, 24, 7, 0, 0, Math.PI * 2); c.fill();
  rr(c, px - 14, Y(0.545) - 32, 28, 20, 6); c.fill();
  text(c, "P", px, Y(0.545) - 21, 13, pal.trim, "center", "800");
  c.strokeStyle = "#4a3423"; c.lineWidth = 2;
  line(c, px - 8, Y(0.545) + 1, px - 2, Y(0.545) + 1, "#4a3423", 2);
  line(c, px + 2, Y(0.545) + 1, px + 8, Y(0.545) + 1, "#4a3423", 2);
  // arm + key ring
  line(c, px - 18, Y(0.70), px - 34, Y(0.80), "#23232e", 11);
  circ(c, px - 36, Y(0.815), 10, null);
  c.strokeStyle = pal.trim; c.lineWidth = 3;
  c.beginPath(); c.arc(px - 36, Y(0.815), 10, 0, Math.PI * 2); c.stroke();
  const teeth = p.teeth ? 2 : 3;
  for (let i = 0; i < teeth; i++) {
    const kx = px - 44 + i * 9;
    line(c, kx, Y(0.815) + 8, kx, Y(0.815) + 26, pal.trim, 4);
    line(c, kx, Y(0.815) + 20, kx + 6, Y(0.815) + 20, pal.trim, 3.5);
    line(c, kx, Y(0.815) + 26, kx + 6, Y(0.815) + 26, pal.trim, 3.5);
  }

  // floor + rug
  c.fillStyle = "#2e2015"; c.fillRect(x, Y(0.90), w, h * 0.10);
  for (let i = 0; i < 10; i++) line(c, X(i / 10), Y(0.90), X(i / 10) - 14, y + h, "rgba(0,0,0,0.4)", 2);
  rr(c, X(0.14), Y(0.915), X(0.72) - X(0.14), h * 0.06, 8);
  c.fillStyle = "#6e2a30"; c.fill(); c.strokeStyle = pal.trim; c.lineWidth = 2; c.stroke();
  c.strokeStyle = "rgba(245,236,210,0.5)";
  rr(c, X(0.17), Y(0.925), X(0.69) - X(0.17), h * 0.04, 6); c.stroke();

  // warm vignette
  const vg = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.35, x + w / 2, y + h / 2, h * 0.85);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.38)");
  c.fillStyle = vg; c.fillRect(x, y, w, h);
  c.restore();
  rr(c, x, y, w, h, 14);
  c.strokeStyle = pal.trim; c.lineWidth = 3; c.stroke();
}
