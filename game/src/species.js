// The lake's cast of characters: species, spots, hours and gear.
// Every row is original to Moonferry Ledger. A species row carries how it
// looks (body colours, pattern), how it fights (strength, run rhythm) and
// what the dockside buyer pays per kilogram, so the ledger can price a catch.

export const RARITY = {
  common: { label: "Common", color: "#b9c8e8", stars: 1 },
  uncommon: { label: "Uncommon", color: "#7fe0b2", stars: 2 },
  rare: { label: "Rare", color: "#6fc3ff", stars: 3 },
  epic: { label: "Epic", color: "#c99aff", stars: 4 },
  legendary: { label: "Legendary", color: "#ffd166", stars: 5 },
};

// spots: which ferry stops favour the species; hours: which times of day.
// depth 0 = surface shadow, 1 = deep shadow. pattern drives render-fish.
export const SPECIES = [
  { id: "dawn-darter", name: "Dawn Darter", rarity: "common", kg: [0.2, 0.7], price: 14,
    strength: 0.35, runEvery: [2.6, 4.2], depth: 0.25, pattern: "stripe",
    body: ["#f7c873", "#e07b4f"], fin: "#b84f35", spots: [0, 1], hours: [0, 1] },
  { id: "reed-perch", name: "Reed Perch", rarity: "common", kg: [0.3, 1.1], price: 16,
    strength: 0.45, runEvery: [2.4, 3.8], depth: 0.4, pattern: "bands",
    body: ["#9fd08a", "#4f8f5a"], fin: "#2f6b45", spots: [0], hours: [0, 1, 2] },
  { id: "silver-sprat", name: "Silver Sprat", rarity: "common", kg: [0.1, 0.4], price: 11,
    strength: 0.25, runEvery: [2.0, 3.4], depth: 0.15, pattern: "plain",
    body: ["#e8f1ff", "#8fb6d9"], fin: "#5f8ab5", spots: [0, 2], hours: [1, 2] },
  { id: "chapel-carp", name: "Chapel Carp", rarity: "uncommon", kg: [1.2, 3.4], price: 22,
    strength: 0.8, runEvery: [2.2, 3.4], depth: 0.65, pattern: "scales",
    body: ["#e6b877", "#a96f3c"], fin: "#7d4f27", spots: [1], hours: [1, 2] },
  { id: "ink-catfish", name: "Ink Catfish", rarity: "uncommon", kg: [1.5, 4.2], price: 26,
    strength: 1.0, runEvery: [2.8, 4.4], depth: 0.85, pattern: "plain",
    body: ["#5a6fa8", "#2c3a66"], fin: "#1d2747", whiskers: true, spots: [1, 3], hours: [2, 3] },
  { id: "lantern-eel", name: "Lantern Eel", rarity: "rare", kg: [0.8, 2.2], price: 44,
    strength: 0.9, runEvery: [1.8, 2.8], depth: 0.55, pattern: "glowdots", eel: true,
    body: ["#3f7f8c", "#173f4d"], fin: "#ffd166", spots: [2, 3], hours: [3] },
  { id: "violet-trout", name: "Violet Trout", rarity: "rare", kg: [0.9, 2.6], price: 48,
    strength: 1.05, runEvery: [1.9, 3.0], depth: 0.35, pattern: "spots",
    body: ["#b48ce0", "#6a4a9e"], fin: "#4a2f73", spots: [0, 2], hours: [0, 2] },
  { id: "ferry-pike", name: "Ferry Pike", rarity: "rare", kg: [2.0, 5.0], price: 40,
    strength: 1.25, runEvery: [2.0, 3.2], depth: 0.5, pattern: "bands", pike: true,
    body: ["#7fae6d", "#3d6b3a"], fin: "#2a4d2a", spots: [2], hours: [1, 2] },
  { id: "gilded-koi", name: "Gilded Koi", rarity: "epic", kg: [1.0, 3.0], price: 95,
    strength: 1.15, runEvery: [2.2, 3.6], depth: 0.3, pattern: "patches",
    body: ["#ffe3a3", "#f2a541"], fin: "#e07b2a", spots: [1], hours: [0, 2] },
  { id: "moon-mackerel", name: "Moon Mackerel", rarity: "epic", kg: [1.4, 3.6], price: 88,
    strength: 1.35, runEvery: [1.6, 2.6], depth: 0.45, pattern: "stripe",
    body: ["#a8d8ff", "#3a6fd8"], fin: "#274b96", spots: [2, 3], hours: [3] },
  { id: "abbess-sturgeon", name: "Abbess Sturgeon", rarity: "legendary", kg: [6.0, 12.0], price: 120,
    strength: 1.8, runEvery: [2.4, 3.8], depth: 0.8, pattern: "scales",
    body: ["#cfd6e4", "#6b7690"], fin: "#454e63", spots: [3], hours: [2, 3] },
  { id: "first-ferryman", name: "The First Ferryman", rarity: "legendary", kg: [4.0, 8.0], price: 160,
    strength: 1.6, runEvery: [1.8, 2.8], depth: 0.6, pattern: "glowdots",
    body: ["#ffe9b0", "#d98a2b"], fin: "#fff3d6", spots: [3], hours: [3] },
];

export const SPOTS = [
  { id: "reeds", name: "Reed Shallows", depthM: 3, note: "Perch and darters sip the surface",
    sky: ["#f6b17a", "#f9dcb0"], water: ["#3d8fa8", "#14506b"], hill: "#5a6f9e" },
  { id: "chapel", name: "Sunken Chapel", depthM: 9, note: "Carp circle the drowned bell tower",
    sky: ["#7fb2e5", "#dceefb"], water: ["#2f7fa8", "#0f4066"], hill: "#4a6390" },
  { id: "channel", name: "Moonferry Channel", depthM: 14, note: "Pike ride the ferry's own wake",
    sky: ["#f28c6b", "#f7c98b"], water: ["#2b6f96", "#0d3658"], hill: "#54497e" },
  { id: "lantern", name: "Deep Lantern Hole", depthM: 26, note: "Something old answers a lit lure",
    sky: ["#1d2a55", "#3c4a7d"], water: ["#173f66", "#081e38"], hill: "#232c4f" },
];

export const HOURS = [
  { id: "dawn", name: "Dawn", clock: "05:40", tint: "rgba(255,170,90,0.16)" },
  { id: "noon", name: "Noon", clock: "12:10", tint: "rgba(255,255,230,0.05)" },
  { id: "dusk", name: "Dusk", clock: "19:25", tint: "rgba(255,110,70,0.18)" },
  { id: "night", name: "Night", clock: "23:05", tint: "rgba(10,16,60,0.34)" },
];

// Gear changes the cast and the fight, and the shop sells it between casts.
export const GEAR = [
  { id: "rod", name: "Willow Rod", icon: "rod", base: 60, max: 4,
    blurb: "+reel speed, longer casts" },
  { id: "line", name: "Braided Line", icon: "line", base: 55, max: 4,
    blurb: "+tension limit before it snaps" },
  { id: "lure", name: "Lantern Lure", icon: "lure", base: 70, max: 4,
    blurb: "rarer fish notice the bobber" },
  { id: "lamp", name: "Deck Lamp", icon: "lamp", base: 45, max: 3,
    blurb: "night bites come sooner" },
];

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// How strongly a species is drawn to the bobber before spot/hour bonuses.
export function rarityWeight(species, lureLevel) {
  const base = { common: 100, uncommon: 46, rare: 18, epic: 7, legendary: 2.2 }[species.rarity];
  const lureBoost = species.rarity === "common" ? 1 : 1 + lureLevel * 0.55;
  return base * lureBoost;
}
