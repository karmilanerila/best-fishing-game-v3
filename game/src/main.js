// Moonferry Ledger — entry point: input, the frame loop, tiny WebAudio
// sounds, and staged screenshot scenes (?shot=cover|cast|shop|journal) that
// render real game states deterministically for the dossier.

import { createGame, refreshShadows, moveSpot, advanceHour, buyGear, recordCatch, say } from "./state.js";
import {
  startCharge, releaseCast, updateFlight, updateWait, hookFish, updateFight,
  updateLanded, updateSplashes, updateShadows, splash, WATER_Y,
} from "./fight.js";
import { speciesById } from "./species.js";
import { drawScene, W, H } from "./render.js";
import { drawShop, drawJournal, drawDocked } from "./panels.js";

const canvas = document.getElementById("lake");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") || 20261214);
let game = createGame(seed);
refreshShadows(game);

let holding = false;
let audio = null;

function tone(freq, dur, type = "sine", gain = 0.05, slide = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audio.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), audio.currentTime + dur);
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

function press() {
  if (game.phase === "aim") { startCharge(game); tone(220, 0.12, "triangle", 0.03, 160); }
  else if (game.phase === "wait" || game.phase === "bite") {
    hookFish(game);
    tone(game.phase === "fight" ? 520 : 180, 0.16, "triangle", 0.06, 240);
  }
  holding = true;
}

function release() {
  if (game.phase === "charge") { releaseCast(game); tone(340, 0.22, "sine", 0.04, -180); }
  holding = false;
}

function togglePanel(name) {
  if (game.phase === name) { game.phase = game.returnPhase || "aim"; return; }
  if (["aim", "shop", "journal"].includes(game.phase)) {
    game.returnPhase = "aim";
    game.phase = name;
  }
}

function restart() {
  game = createGame(seed + Math.floor(game.time));
  refreshShadows(game);
  say(game, "A new crossing. Hold SPACE to charge your cast", 3);
}

window.addEventListener("keydown", (ev) => {
  if (ev.repeat) return;
  const key = ev.key.toLowerCase();
  if (key === " " || key === "enter") { ev.preventDefault(); press(); }
  else if (key === "a" || key === "arrowleft") moveSpot(game, -1);
  else if (key === "d" || key === "arrowright") moveSpot(game, 1);
  else if (key === "t") advanceHour(game);
  else if (key === "b") togglePanel("shop");
  else if (key === "j") togglePanel("journal");
  else if (key === "r") restart();
  else if (game.phase === "shop" && ["1", "2", "3", "4"].includes(key)) {
    if (buyGear(game, Number(key) - 1)) tone(880, 0.14, "triangle", 0.05, 220);
  }
});
window.addEventListener("keyup", (ev) => {
  if (ev.key === " " || ev.key === "Enter") release();
});

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (ev.clientX - rect.left) * (W / rect.width),
    y: (ev.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener("pointerdown", (ev) => {
  const p = canvasPoint(ev);
  if (game.phase === "shop") {
    for (let i = 0; i < 4; i++) {
      const x = 116 + (i % 2) * 352;
      const y = 222 + Math.floor(i / 2) * 168;
      if (p.x >= x && p.x <= x + 328 && p.y >= y && p.y <= y + 148) {
        game.shopCursor = i;
        if (buyGear(game, i)) tone(880, 0.14, "triangle", 0.05, 220);
        return;
      }
    }
    togglePanel("shop");
    return;
  }
  if (game.phase === "journal" || game.phase === "docked") {
    if (game.phase === "docked") restart(); else togglePanel("journal");
    return;
  }
  press();
});
window.addEventListener("pointerup", release);

function step(dt) {
  game.time += dt;
  if (game.phase === "charge") game.charge = Math.min(1, game.charge + dt * 0.85);
  if (game.phase === "flight") updateFlight(game, dt);
  if (game.phase === "wait") updateWait(game, dt);
  if (game.phase === "bite" && game.time > game.biteUntil) {
    say(game, "It spat the lure and vanished…", 2.4);
    game.combo = 0;
    game.phase = "aim";
    game.castsLeft -= 1;
    game.bobber = null;
    refreshShadows(game);
  }
  if (game.phase === "fight") {
    const before = game.phase;
    updateFight(game, dt, holding);
    if (before === "fight" && game.phase === "landed") tone(660, 0.3, "triangle", 0.07, 440);
  }
  updateLanded(game);
  updateShadows(game, dt);
  updateSplashes(game, dt);
}

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  step(dt);
  drawScene(ctx, game);
  if (game.phase === "shop") drawShop(ctx, game);
  if (game.phase === "journal") drawJournal(ctx, game);
  if (game.phase === "docked") drawDocked(ctx, game);
  requestAnimationFrame(frame);
}

// --- Staged scenes for screenshots: real states, seeded, mid-action. ---
function stageLedger() {
  // [species, kg, spot, hour] — a believable day so far, priced in the ledger.
  const rows = [
    ["violet-trout", 1.84, 0, 0], ["reed-perch", 0.72, 0, 0], ["chapel-carp", 2.41, 1, 1],
    ["dawn-darter", 0.44, 0, 0], ["ferry-pike", 3.18, 2, 2], ["silver-sprat", 0.26, 2, 2],
  ];
  for (const [id, kg, spot, hour] of rows) {
    game.spot = spot;
    game.hour = hour;
    recordCatch(game, speciesById(id), kg);
  }
  game.castsLeft = 17;
}

function stage(shot) {
  game.time = 12.4;
  if (shot === "cover") {
    stageLedger();
    game.spot = 2; game.hour = 2;
    refreshShadows(game);
    const species = speciesById("gilded-koi");
    game.phase = "fight";
    game.fight = {
      species, kg: 2.63, distance: 0.46, tension: 0.62, strain: 0.62,
      mood: "leap", moodUntil: game.time + 0.6,
      fishX: 618, fishY: WATER_Y - 96, leapT: 0.42,
    };
    game.bobber = { x: 618, y: WATER_Y + 14, landed: true };
    splash(game, 618, WATER_Y + 18, 70);
    splash(game, 560, WATER_Y + 20, 26);
    say(game, "It LEAPS — ease off, then reel when it rests!", 99);
  } else if (shot === "cast") {
    stageLedger();
    game.spot = 0; game.hour = 0;
    refreshShadows(game);
    game.phase = "charge";
    game.charge = 0.72;
    say(game, "Dawn at the Reed Shallows — aim for a shadow", 99);
  } else if (shot === "shop") {
    stageLedger();
    game.spot = 1; game.hour = 1;
    game.gear = { rod: 2, line: 1, lure: 2, lamp: 1 };
    game.coins = 386;
    refreshShadows(game);
    game.phase = "shop";
    game.shopCursor = 2;
  } else if (shot === "journal") {
    stageLedger();
    for (const [id, kg] of [["ink-catfish", 2.9], ["lantern-eel", 1.37], ["moon-mackerel", 2.22]]) {
      recordCatch(game, speciesById(id), kg);
    }
    game.spot = 3; game.hour = 3;
    refreshShadows(game);
    game.phase = "journal";
  }
  // Freeze staged splashes mid-air for the render.
  for (let i = 0; i < 7; i++) updateSplashes(game, 0.045);
}

const shot = params.get("shot");
if (shot) {
  stage(shot);
  drawScene(ctx, game);
  if (game.phase === "shop") drawShop(ctx, game);
  if (game.phase === "journal") drawJournal(ctx, game);
  if (game.phase === "docked") drawDocked(ctx, game);
  document.title = `Moonferry Ledger — ${shot}`;
} else {
  say(game, "Hold SPACE to charge your cast — aim for a fish shadow", 4);
  requestAnimationFrame(frame);
}
