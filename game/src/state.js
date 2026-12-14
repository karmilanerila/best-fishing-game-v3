// Day state for Moonferry Ledger: the ferry crossing, the ledger, the shop.
// The whole day is one crossing: 24 casts before the ferry docks. Every catch
// is written into the ledger with its price the moment it lands, so the right
// hand panel always shows what the day is worth so far.

import { makeRng, range, pickWeighted, clamp } from "./rng.js";
import { SPECIES, SPOTS, HOURS, GEAR, rarityWeight } from "./species.js";

export const CASTS_PER_DAY = 24;
export const DAY_GOAL_COINS = 900;

export function createGame(seed) {
  return {
    seed,
    rng: makeRng(seed),
    time: 0,
    phase: "aim", // aim | charge | flight | wait | bite | fight | landed | shop | journal | docked
    spot: 2,
    hour: 2,
    castsLeft: CASTS_PER_DAY,
    coins: 40,
    dayWorth: 0,
    caughtCount: 0,
    escapedCount: 0,
    bestKg: 0,
    combo: 0,
    gear: { rod: 0, line: 0, lure: 0, lamp: 0 },
    ledger: [], // newest first: {name, kg, coins, rarity, spot, hour}
    journal: {}, // species id -> {count, bestKg}
    charge: 0,
    bobber: null,
    shadows: [],
    fight: null,
    lastCatch: null,
    message: "Hold SPACE to charge your cast",
    messageUntil: 0,
    splash: [],
    shopCursor: 0,
    returnPhase: "aim",
    won: false,
  };
}

export function say(game, text, seconds = 2.6) {
  game.message = text;
  game.messageUntil = game.time + seconds;
}

export function gearPrice(game, gearRow) {
  const level = game.gear[gearRow.id];
  if (level >= gearRow.max) return null;
  return Math.round(gearRow.base * Math.pow(1.75, level));
}

export function buyGear(game, index) {
  const row = GEAR[index];
  if (!row) return false;
  const price = gearPrice(game, row);
  if (price === null) { say(game, `${row.name} is already the finest aboard`); return false; }
  if (game.coins < price) { say(game, `Need ${price} coins for the ${row.name}`); return false; }
  game.coins -= price;
  game.gear[row.id] += 1;
  say(game, `${row.name} Lv${game.gear[row.id]} fitted — ${row.blurb}`);
  return true;
}

// Which species is eyeing the bobber here, at this hour, with this lure?
export function rollSpecies(game) {
  const here = SPECIES.filter(
    (s) => s.spots.includes(game.spot) || s.hours.includes(game.hour),
  );
  const pool = here.length ? here : SPECIES;
  return pickWeighted(game.rng, pool, (s) => {
    let w = rarityWeight(s, game.gear.lure);
    if (s.spots.includes(game.spot)) w *= 2.6;
    if (s.hours.includes(game.hour)) w *= 2.2;
    if (!s.spots.includes(game.spot) && !s.hours.includes(game.hour)) w *= 0.12;
    return w;
  });
}

export function rollWeight(game, species) {
  const t = Math.pow(game.rng(), 1.35); // most fish are modest, a few are monsters
  return +(species.kg[0] + t * (species.kg[1] - species.kg[0])).toFixed(2);
}

export function priceCatch(species, kg, combo) {
  const comboBonus = 1 + Math.min(combo, 8) * 0.06;
  return Math.max(3, Math.round(species.price * kg * comboBonus));
}

export function recordCatch(game, species, kg) {
  const coins = priceCatch(species, kg, game.combo);
  game.combo += 1;
  game.caughtCount += 1;
  game.coins += coins;
  game.dayWorth += coins;
  game.bestKg = Math.max(game.bestKg, kg);
  const entry = {
    id: species.id, name: species.name, rarity: species.rarity, kg, coins,
    spot: SPOTS[game.spot].name, hour: HOURS[game.hour].name,
  };
  game.ledger.unshift(entry);
  const seen = game.journal[species.id] || { count: 0, bestKg: 0 };
  seen.count += 1;
  seen.bestKg = Math.max(seen.bestKg, kg);
  game.journal[species.id] = seen;
  game.lastCatch = entry;
  return entry;
}

export function recordEscape(game, species) {
  game.escapedCount += 1;
  game.combo = 0;
  say(game, `The ${species.name} slipped the hook…`);
}

// Fish shadows drifting under the surface: the player reads them before casting.
export function refreshShadows(game) {
  const count = 5 + Math.floor(game.rng() * 3);
  game.shadows = [];
  for (let i = 0; i < count; i++) {
    const species = rollSpecies(game);
    game.shadows.push({
      species,
      x: range(game.rng, 430, 845),
      depth: species.depth,
      dir: game.rng() < 0.5 ? -1 : 1,
      speed: range(game.rng, 9, 26),
      phase: range(game.rng, 0, Math.PI * 2),
      size: 0.55 + species.kg[1] / 9,
    });
  }
}

export function moveSpot(game, delta) {
  if (!["aim", "shop", "journal"].includes(game.phase)) return;
  game.spot = clamp(game.spot + delta, 0, SPOTS.length - 1);
  refreshShadows(game);
  say(game, `${SPOTS[game.spot].name} — ${SPOTS[game.spot].note}`);
}

export function advanceHour(game) {
  if (!["aim", "shop", "journal"].includes(game.phase)) return;
  game.hour = (game.hour + 1) % HOURS.length;
  refreshShadows(game);
  say(game, `${HOURS[game.hour].name} ${HOURS[game.hour].clock} — the water changes its mind`);
}

// One cast spent: dock the ferry when the crossing's casts run out.
export function finishCast(game) {
  game.castsLeft -= 1;
  game.fight = null;
  game.bobber = null;
  if (game.castsLeft <= 0) {
    game.phase = "docked";
    game.won = game.dayWorth >= DAY_GOAL_COINS;
  } else {
    game.phase = "aim";
    refreshShadows(game);
  }
}
