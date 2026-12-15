// Entry point: canvas setup, seeded shot states, and the game loop.
import { createGame, startStop, tick } from "./campaign-state.js";
import { render, VIEW } from "./render-hud.js";
import { attachInput } from "./input-keyboard-mouse.js";
import { applyShot } from "./shot-seeded-states.js";
import { dailySeed } from "./seeded-random.js";
import { playClack } from "./audio-synth.js";

const canvas = document.getElementById("game");
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext("2d");

const params = new URLSearchParams(location.search);
const seed = params.has("seed") ? Number(params.get("seed")) : dailySeed();
const game = createGame(seed);
startStop(game, 0);
game.score = 600; // opening float so the first priced decision is real
const shot = params.get("shot");
if (shot) applyShot(game, shot);

let dirty = true;
attachInput(canvas, game, () => { dirty = true; });

let last = performance.now();
let clackAt = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    tick(game, dt);
    if (game.screen === "play" && !game.paused && now > clackAt) {
      playClack();
      clackAt = now + 1400;
    }
    dirty = true;
  }
  if (dirty) {
    render(ctx, game);
    dirty = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
