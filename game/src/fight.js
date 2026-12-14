// The cast, the bite and the fight.
// The fight is read, not mashed: the fish alternates between resting (reel
// now) and running (let go, or tension climbs to a snap). The tension meter,
// the bent rod and the fish's own body language all say which it is doing.

import { range, clamp } from "./rng.js";
import { rollSpecies, rollWeight, recordCatch, recordEscape, finishCast, say } from "./state.js";

export const ROD_TIP = { x: 452, y: 238 };
export const WATER_Y = 430;

export function startCharge(game) {
  if (game.phase !== "aim") return;
  game.phase = "charge";
  game.charge = 0;
}

export function releaseCast(game) {
  if (game.phase !== "charge") return;
  const power = clamp(game.charge, 0.12, 1);
  const targetX = 505 + power * (325 + game.gear.rod * 22);
  game.bobber = {
    x: ROD_TIP.x, y: ROD_TIP.y,
    vx: (targetX - ROD_TIP.x) / 1.02, vy: -(252 + power * 128),
    landed: false, ripples: 0,
  };
  game.phase = "flight";
  say(game, power > 0.85 ? "A long cast into deep water!" : "The lure kisses the lake…", 1.6);
}

export function updateFlight(game, dt) {
  const b = game.bobber;
  if (!b) return;
  b.vy += 620 * dt;
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  if (b.y >= WATER_Y + 14 && b.vy > 0) {
    b.y = WATER_Y + 14;
    b.landed = true;
    splash(game, b.x, b.y, 14);
    beginWait(game);
  }
}

function beginWait(game) {
  const lampCut = game.hour === 3 ? game.gear.lamp * 0.7 : game.gear.lamp * 0.25;
  game.phase = "wait";
  game.wait = {
    species: rollSpecies(game),
    biteAt: game.time + Math.max(1.1, range(game.rng, 2.2, 5.2) - lampCut),
    nibbles: 0,
    nextNibble: game.time + range(game.rng, 0.7, 1.6),
  };
  say(game, "Watch the bobber. Press the instant it dives!", 3);
}

export function updateWait(game, dt) {
  const w = game.wait;
  if (!w) return;
  if (game.time >= w.nextNibble && game.time < w.biteAt - 0.25) {
    w.nibbles += 1;
    w.nextNibble = game.time + range(game.rng, 0.6, 1.4);
    if (game.bobber) splash(game, game.bobber.x, game.bobber.y, 4);
  }
  if (game.time >= w.biteAt) {
    game.phase = "bite";
    game.biteUntil = game.time + 0.85;
    if (game.bobber) splash(game, game.bobber.x, game.bobber.y, 22);
    say(game, "IT DIVES — PRESS NOW!", 0.9);
  }
}

export function hookFish(game) {
  if (game.phase === "wait") {
    say(game, "Too soon — you scared it off. Cast again.", 2.2);
    game.combo = 0;
    finishCast(game);
    return;
  }
  if (game.phase !== "bite") return;
  const species = game.wait.species;
  const kg = rollWeight(game, species);
  game.fight = {
    species, kg,
    distance: 1, // 1 = far out, 0 = at the ferry rail
    tension: 0.25,
    mood: "rest", // rest | run | leap
    moodUntil: game.time + range(game.rng, 1.2, 2.2),
    fishX: game.bobber ? game.bobber.x : 700,
    fishY: WATER_Y + 60 + species.depth * 150,
    leapT: 0,
    strain: 0,
  };
  game.phase = "fight";
  say(game, `Hooked: ${species.name}! Reel while it rests — release when it runs!`, 3.2);
}

export function updateFight(game, dt, holding) {
  const f = game.fight;
  if (!f) return;
  const s = f.species;
  if (game.time >= f.moodUntil) {
    const roll = game.rng();
    f.mood = roll < 0.52 ? "rest" : roll < 0.86 ? "run" : "leap";
    const [lo, hi] = s.runEvery;
    f.moodUntil = game.time + (f.mood === "leap" ? 0.85 : range(game.rng, lo * 0.55, hi * 0.62));
    if (f.mood === "leap") { f.leapT = 0; splash(game, f.fishX, WATER_Y + 16, 26); }
    if (f.mood === "run") say(game, "It RUNS — let go of the reel!", 1.4);
    if (f.mood === "rest") say(game, "It rests — reel, reel!", 1.4);
  }
  const tensionLimit = 1 + game.gear.line * 0.16;
  const reelPower = 0.19 + game.gear.rod * 0.04;
  if (holding && f.mood === "rest") {
    f.distance -= reelPower * dt * (1.25 - s.strength * 0.28);
    f.tension += dt * 0.22;
  } else if (holding && f.mood !== "rest") {
    f.tension += dt * (0.55 + s.strength * 0.5);
    f.distance += dt * 0.03;
  } else {
    f.tension -= dt * 0.5;
    if (f.mood === "run") f.distance += dt * 0.042 * s.strength;
    if (f.mood === "rest") f.distance += dt * 0.012;
  }
  f.tension = clamp(f.tension, 0.04, tensionLimit + 0.25);
  f.distance = clamp(f.distance, 0, 1.12);
  f.strain = f.tension / tensionLimit;
  // The fish is pulled toward the rail as distance falls; it darts sideways on a run.
  const targetX = 360 + f.distance * 470;
  const dart = f.mood === "run" ? Math.sin(game.time * 7) * 46 : Math.sin(game.time * 1.7) * 16;
  f.fishX += (targetX + dart - f.fishX) * Math.min(1, dt * 3.2);
  if (f.mood === "leap") {
    f.leapT += dt / 0.85;
    const arc = Math.sin(clamp(f.leapT, 0, 1) * Math.PI);
    f.fishY = WATER_Y + 26 - arc * 150;
  } else {
    f.fishY += ((WATER_Y + 58 + s.depth * 150) - f.fishY) * Math.min(1, dt * 2.4);
  }
  if (f.tension >= tensionLimit) {
    splash(game, f.fishX, WATER_Y + 14, 30);
    say(game, "SNAP! The line gave way under the strain.", 2.6);
    recordEscape(game, s);
    finishCast(game);
    return;
  }
  if (f.distance >= 1.1) {
    recordEscape(game, s);
    finishCast(game);
    return;
  }
  if (f.distance <= 0.02) {
    const entry = recordCatch(game, s, f.kg);
    splash(game, 372, WATER_Y + 10, 34);
    say(game, `${entry.name} landed — ${entry.kg.toFixed(2)} kg, +${entry.coins} coins!`, 3.4);
    game.phase = "landed";
    game.landedUntil = game.time + 2.4;
    game.landedFish = { species: s, kg: f.kg, coins: entry.coins };
    game.fight = null;
    game.bobber = null;
  }
}

export function updateLanded(game) {
  if (game.phase === "landed" && game.time >= game.landedUntil) finishCast(game);
}

export function splash(game, x, y, count) {
  for (let i = 0; i < count; i++) {
    game.splash.push({
      x, y,
      vx: range(game.rng, -70, 70),
      vy: range(game.rng, -190, -40),
      life: range(game.rng, 0.35, 0.8),
      r: range(game.rng, 1.6, 3.6),
    });
  }
  if (game.splash.length > 260) game.splash.splice(0, game.splash.length - 260);
}

export function updateSplashes(game, dt) {
  for (const p of game.splash) {
    p.life -= dt;
    p.vy += 560 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  game.splash = game.splash.filter((p) => p.life > 0);
}

export function updateShadows(game, dt) {
  for (const sh of game.shadows) {
    sh.x += sh.dir * sh.speed * dt;
    if (sh.x < 405) { sh.x = 405; sh.dir = 1; }
    if (sh.x > 862) { sh.x = 862; sh.dir = -1; }
  }
}
