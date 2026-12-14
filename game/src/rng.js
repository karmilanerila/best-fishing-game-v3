// Seeded randomness for Moonferry Ledger.
// One mulberry32 stream drives fish, weather sparkle and bite timing, so a
// given seed always plays the same day and screenshots are reproducible.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, lo, hi) {
  return lo + rng() * (hi - lo);
}

export function intRange(rng, lo, hi) {
  return Math.floor(range(rng, lo, hi + 1));
}

export function pickWeighted(rng, rows, weightOf) {
  let total = 0;
  for (const row of rows) total += Math.max(0, weightOf(row));
  if (total <= 0) return rows[0];
  let roll = rng() * total;
  for (const row of rows) {
    roll -= Math.max(0, weightOf(row));
    if (roll <= 0) return row;
  }
  return rows[rows.length - 1];
}

// Keep a value inside [lo, hi] — tension, distance and charge all live here.
export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
