// Mouse + keyboard input: panel accusations, priced-row buttons,
// stake/tool hotkeys, atlas and pause.
import { PANEL_A, PANEL_B, hitRegions, VIEW } from "./render-hud.js";
import { accuse, setStake, useTool, chooseDilemma, accusePorter } from "./campaign-state.js";
import { setMuted, isMuted } from "./audio-synth.js";

export function attachInput(canvas, g, onChange) {
  function toView(ev) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - rect.left) / rect.width) * VIEW.w,
      y: ((ev.clientY - rect.top) / rect.height) * VIEW.h,
    };
  }

  canvas.addEventListener("pointerdown", (ev) => {
    const { x, y } = toView(ev);
    for (const r of hitRegions) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (r.action === "stake") setStake(g, r.value);
        else if (r.action === "tool") useTool(g, r.value);
        else if (r.action === "dilemma") chooseDilemma(g, r.value);
        else if (r.action === "porter") accusePorter(g, r.value);
        onChange();
        return;
      }
    }
    if (g.screen === "play" || g.screen === "finale") {
      for (const panel of [PANEL_A, PANEL_B]) {
        if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
          accuse(g, (x - panel.x) / panel.w, (y - panel.y) / panel.h);
          onChange();
          return;
        }
      }
      // finale panels are smaller; reuse the same accusation mapping
      if (g.screen === "finale") {
        const panels = [{ x: 12, y: 78, w: 320, h: 258 }, { x: 342, y: 78, w: 320, h: 258 }];
        for (const panel of panels) {
          if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
            accuse(g, (x - panel.x) / panel.w, (y - panel.y) / panel.h);
            onChange();
            return;
          }
        }
      }
    }
  });

  window.addEventListener("keydown", (ev) => {
    const k = ev.key.toLowerCase();
    if (k === "1" || k === "2" || k === "3") {
      if (g.screen === "dilemma") chooseDilemma(g, ["oil", "seals", "wager"][Number(k) - 1]);
      else setStake(g, Number(k));
    } else if (k === "h") useTool(g, "lantern");
    else if (k === "t") useTool(g, "timetable");
    else if (k === "b") useTool(g, "brake");
    else if (k === "f") useTool(g, "freeze");
    else if (k === "m") g.screen = g.screen === "atlas" ? "play" : "atlas";
    else if (k === "p" || k === " ") { g.paused = !g.paused; ev.preventDefault(); }
    else if (k === "s") setMuted(!isMuted());
    onChange();
  });
}
