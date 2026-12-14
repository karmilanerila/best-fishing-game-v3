// Painting the crossing: sky, hills, water, the ferry deck, the angler,
// the line, and the always-visible day ledger on the right. The cover frame
// is a mid-fight moment where water, line, fish, counted catch and the
// priced ledger all read at a glance.

import { SPOTS, HOURS, RARITY } from "./species.js";
import { DAY_GOAL_COINS, CASTS_PER_DAY } from "./state.js";
import { ROD_TIP, WATER_Y } from "./fight.js";
import { drawFish, shade } from "./render-fish.js";

export const W = 1280;
export const H = 720;
export const SCENE_W = 884;

const INK = "#16213d";
const PAPER = "#fff6e3";
const GOLD = "#ffd166";

export function drawScene(ctx, game) {
  const spot = SPOTS[game.spot];
  const hour = HOURS[game.hour];
  drawSky(ctx, game, spot);
  drawHills(ctx, game, spot);
  drawWater(ctx, game, spot);
  drawShadows(ctx, game);
  drawFerry(ctx, game);
  drawLineAndBobber(ctx, game);
  drawFightFish(ctx, game);
  drawSplashes(ctx, game);
  ctx.fillStyle = hour.tint;
  ctx.fillRect(0, 0, SCENE_W, H);
  if (game.hour === 3) drawStars(ctx, game);
  drawHud(ctx, game);
  drawLedger(ctx, game);
  drawMessage(ctx, game);
}

function drawSky(ctx, game, spot) {
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, spot.sky[0]);
  g.addColorStop(1, spot.sky[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, WATER_Y + 2);
  // Sun or moon, placed by the hour.
  const sunX = [150, 470, 720, 690][game.hour];
  const sunY = [150, 84, 190, 104][game.hour];
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, game.hour === 3 ? "rgba(230,238,255,0.75)" : "rgba(255,214,130,0.85)");
  glow.addColorStop(1, "rgba(255,214,130,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = game.hour === 3 ? "#eef3ff" : "#fff0bd";
  ctx.beginPath(); ctx.arc(sunX, sunY, game.hour === 3 ? 30 : 38, 0, Math.PI * 2); ctx.fill();
  if (game.hour === 3) {
    ctx.fillStyle = spot.sky[0];
    ctx.beginPath(); ctx.arc(sunX + 16, sunY - 8, 26, 0, Math.PI * 2); ctx.fill();
  }
  // Drifting clouds.
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 211 + game.time * (4 + i)) % (SCENE_W + 240)) - 120;
    const cy = 56 + (i % 3) * 44;
    cloud(ctx, cx, cy, 46 + i * 9);
  }
  // Birds at dawn and dusk.
  if (game.hour === 0 || game.hour === 2) {
    ctx.strokeStyle = "rgba(30,40,70,0.75)";
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i++) {
      const bx = 120 + i * 96 + Math.sin(game.time * 0.7 + i) * 12;
      const by = 96 + (i % 3) * 30 + Math.cos(game.time + i * 2) * 5;
      const flap = Math.sin(game.time * 6 + i * 1.7) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 13, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 6, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap);
      ctx.stroke();
    }
  }
}

function cloud(ctx, x, y, r) {
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.34, 0, 0, Math.PI * 2);
  ctx.ellipse(x - r * 0.5, y + r * 0.12, r * 0.62, r * 0.26, 0, 0, Math.PI * 2);
  ctx.ellipse(x + r * 0.52, y + r * 0.1, r * 0.66, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawStars(ctx, game) {
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 70; i++) {
    const x = (i * 137) % SCENE_W;
    const y = (i * 53) % 300;
    const tw = 0.5 + 0.5 * Math.sin(game.time * 2 + i);
    ctx.globalAlpha = 0.35 + tw * 0.6;
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
}

function drawHills(ctx, game, spot) {
  // Far ridge.
  ctx.fillStyle = shade(spot.hill, 26);
  ctx.globalAlpha = 0.75;
  ridge(ctx, 318, 46, 0.9);
  ctx.globalAlpha = 1;
  // Near ridge with pines.
  ctx.fillStyle = spot.hill;
  ridge(ctx, 372, 60, 1.7);
  ctx.fillStyle = shade(spot.hill, -30);
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 35 + ((i * 29) % 13);
    const y = 392 - Math.abs(Math.sin(i * 1.7)) * 34;
    pine(ctx, x, y, 26 + (i % 4) * 6);
  }
  // The drowned chapel tower at its spot, a lighthouse feel elsewhere.
  if (game.spot === 1) {
    ctx.fillStyle = "#3c4a6e";
    ctx.fillRect(688, 262, 44, 150);
    ctx.beginPath();
    ctx.moveTo(680, 262); ctx.lineTo(710, 214); ctx.lineTo(740, 262); ctx.closePath(); ctx.fill();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(710, 300, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3c4a6e";
    ctx.fillRect(706, 196, 8, 26);
  }
}

function ridge(ctx, baseY, amp, seed) {
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 4);
  for (let x = 0; x <= SCENE_W; x += 22) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.006 * seed + seed * 3)) * amp);
  }
  ctx.lineTo(SCENE_W, WATER_Y + 4);
  ctx.closePath();
  ctx.fill();
}

function pine(ctx, x, y, h) {
  ctx.beginPath();
  ctx.moveTo(x, y - h);
  ctx.lineTo(x - h * 0.3, y);
  ctx.lineTo(x + h * 0.3, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 2, y, 4, 8);
}

function drawWater(ctx, game, spot) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  g.addColorStop(0, spot.water[0]);
  g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, SCENE_W, H - WATER_Y);
  // Light path under the sun/moon.
  const sunX = [150, 470, 720, 690][game.hour];
  ctx.fillStyle = game.hour === 3 ? "rgba(220,232,255,0.16)" : "rgba(255,214,130,0.22)";
  ctx.beginPath();
  ctx.moveTo(sunX - 26, WATER_Y);
  ctx.lineTo(sunX + 26, WATER_Y);
  ctx.lineTo(sunX + 96, H);
  ctx.lineTo(sunX - 96, H);
  ctx.closePath();
  ctx.fill();
  // Moving wave strokes.
  ctx.lineWidth = 2;
  for (let row = 0; row < 9; row++) {
    const y = WATER_Y + 22 + row * 30;
    ctx.strokeStyle = `rgba(255,255,255,${0.2 - row * 0.016})`;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 26) {
      const yy = y + Math.sin(x * 0.03 + game.time * 1.6 + row * 1.3) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Sparkles.
  ctx.fillStyle = "rgba(255,240,200,0.8)";
  for (let i = 0; i < 34; i++) {
    const x = (i * 173 + Math.sin(game.time * 1.3 + i * 2.1) * 18 + SCENE_W) % SCENE_W;
    const y = WATER_Y + 16 + ((i * 61) % 250);
    const s = 2 + ((i * 7) % 4);
    ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(game.time * 2.2 + i));
    ctx.fillRect(x, y, s * 2.4, 2);
  }
  ctx.globalAlpha = 1;
  // Reeds at the shallows.
  if (game.spot === 0) {
    ctx.strokeStyle = "#2f6b45";
    ctx.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      const x = 560 + i * 20;
      const sway = Math.sin(game.time * 1.4 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 58);
      ctx.quadraticCurveTo(x + sway, WATER_Y + 6, x + sway * 1.8, WATER_Y - 44 - (i % 4) * 9);
      ctx.stroke();
      ctx.fillStyle = "#8a5a33";
      ctx.beginPath();
      ctx.ellipse(x + sway * 1.8, WATER_Y - 52 - (i % 4) * 9, 5, 13, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Depth markers: the water gets deeper toward the right.
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "600 13px Georgia, serif";
  ctx.textAlign = "center";
  for (const [x, label] of [[470, "3 m"], [620, "9 m"], [770, `${SPOTS[game.spot].depthM} m`]]) {
    ctx.fillText(label, x, H - 14);
  }
}

function drawShadows(ctx, game) {
  for (const sh of game.shadows) {
    const y = WATER_Y + 46 + sh.depth * 190 + Math.sin(game.time * 1.3 + sh.phase) * 7;
    drawFish(ctx, sh.x, y, 74 * sh.size, sh.species, {
      shadow: true, alpha: 0.34 + sh.depth * 0.2, flip: sh.dir < 0,
      time: game.time, phase: sh.phase, wagSpeed: 4.5,
    });
  }
}

function drawFerry(ctx, game) {
  const bob = Math.sin(game.time * 1.15) * 3;
  ctx.save();
  ctx.translate(0, bob);
  // Hull.
  const hull = ctx.createLinearGradient(0, 560, 0, 700);
  hull.addColorStop(0, "#7a4a2e");
  hull.addColorStop(1, "#4a2b18");
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(-10, 566);
  ctx.lineTo(392, 566);
  ctx.quadraticCurveTo(438, 600, 404, 656);
  ctx.lineTo(330, 700);
  ctx.lineTo(-10, 700);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,209,102,0.9)";
  ctx.fillRect(-10, 566, 402, 7);
  // Planks.
  ctx.strokeStyle = "rgba(0,0,0,0.22)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(0, 596 + i * 26); ctx.lineTo(404 - i * 16, 596 + i * 26); ctx.stroke();
  }
  // Cabin with a lit window and the ferry name.
  ctx.fillStyle = "#f3e2c2";
  roundRect(ctx, 26, 430, 168, 138, 10); ctx.fill();
  ctx.fillStyle = "#8a4f2e";
  ctx.beginPath();
  ctx.moveTo(14, 436); ctx.lineTo(110, 392); ctx.lineTo(206, 436); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd98a";
  roundRect(ctx, 48, 462, 52, 52, 6); ctx.fill();
  roundRect(ctx, 118, 462, 52, 52, 6); ctx.fill();
  ctx.strokeStyle = "#8a4f2e"; ctx.lineWidth = 4;
  ctx.strokeRect(48, 462, 52, 52); ctx.strokeRect(118, 462, 52, 52);
  ctx.fillStyle = INK;
  ctx.font = "700 21px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("MOONFERRY", 110, 548);
  // Lantern string from cabin roof to the rail post.
  ctx.strokeStyle = "rgba(30,30,50,0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 404);
  ctx.quadraticCurveTo(300, 452, 398, 428);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const x = (1 - t) * (1 - t) * 196 + 2 * (1 - t) * t * 300 + t * t * 398;
    const y = (1 - t) * (1 - t) * 404 + 2 * (1 - t) * t * 452 + t * t * 428;
    const glow = ctx.createRadialGradient(x, y + 14, 2, x, y + 14, 30);
    glow.addColorStop(0, "rgba(255,190,90,0.85)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 32, y - 18, 64, 64);
    ctx.fillStyle = i % 2 ? "#ff9d5c" : GOLD;
    ctx.beginPath(); ctx.ellipse(x, y + 14, 8, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Fishing platform the angler stands on, over the hull.
  ctx.fillStyle = "#8a5a33";
  roundRect(ctx, 196, 508, 224, 16, 6); ctx.fill();
  ctx.fillStyle = "rgba(255,209,102,0.85)";
  ctx.fillRect(196, 508, 224, 4);
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(196 + i * 37, 510); ctx.lineTo(196 + i * 37, 522); ctx.stroke();
  }
  // Rail.
  ctx.strokeStyle = "#5d3a20";
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(210, 512); ctx.lineTo(404, 512); ctx.stroke();
  ctx.lineWidth = 5;
  for (const x of [226, 286, 346, 398]) {
    ctx.beginPath(); ctx.moveTo(x, 512); ctx.lineTo(x, 570); ctx.stroke();
  }
  drawAngler(ctx, game);
  ctx.restore();
  // Wake foam at the hull.
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 10; i++) {
    const x = 330 + i * 34 + Math.sin(game.time * 2 + i) * 8;
    ctx.beginPath();
    ctx.ellipse(x, 688 - i * 2, 22 - i, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAngler(ctx, game) {
  const lean = game.phase === "fight" ? 0.14 + (game.fight ? game.fight.strain * 0.1 : 0)
    : game.phase === "charge" ? -0.1 - game.charge * 0.14 : 0.03;
  ctx.save();
  ctx.translate(262, 512);
  ctx.rotate(lean);
  // Legs + boots.
  ctx.strokeStyle = "#2e3a5c";
  ctx.lineWidth = 15;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-14, 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(20, 2); ctx.stroke();
  ctx.fillStyle = "#3a2a1a";
  ctx.fillRect(-28, -2, 26, 10);
  ctx.fillRect(8, -2, 28, 10);
  // Coat.
  const coat = ctx.createLinearGradient(0, -150, 0, -44);
  coat.addColorStop(0, "#d96f4e");
  coat.addColorStop(1, "#a84a30");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -44);
  ctx.quadraticCurveTo(-30, -118, -12, -146);
  ctx.lineTo(18, -146);
  ctx.quadraticCurveTo(32, -110, 26, -44);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.fillRect(-24, -58, 50, 7);
  // Scarf.
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.ellipse(2, -142, 17, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  const flutter = Math.sin(game.time * 5) * 5;
  ctx.beginPath();
  ctx.moveTo(-12, -140);
  ctx.quadraticCurveTo(-44, -128 + flutter, -58, -104 + flutter);
  ctx.lineTo(-42, -98 + flutter);
  ctx.quadraticCurveTo(-30, -118, -8, -128);
  ctx.closePath();
  ctx.fill();
  // Head + hat.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(4, -166, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2e3a5c";
  ctx.beginPath(); ctx.ellipse(4, -180, 27, 8, -0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-13, -204, 34, 26);
  ctx.fillStyle = GOLD;
  ctx.fillRect(-13, -184, 34, 6);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(14, -166, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(12, -156, 6, 0.2, 1.7); ctx.stroke();
  // Arms to the rod grip.
  ctx.strokeStyle = "#c25a3a";
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(12, -128); ctx.quadraticCurveTo(38, -112, 52, -96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -118); ctx.quadraticCurveTo(30, -100, 44, -84); ctx.stroke();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(54, -95, 8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  drawRod(ctx, game);
}

function rodTipNow(game) {
  const bend = game.phase === "fight" && game.fight ? game.fight.strain * 46
    : game.phase === "charge" ? -game.charge * 34 : 6;
  return { x: ROD_TIP.x + bend * 0.55, y: ROD_TIP.y + bend };
}

function drawRod(ctx, game) {
  const grip = { x: 316, y: 420 };
  const tip = rodTipNow(game);
  ctx.strokeStyle = "#6b4423";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(grip.x - 16, grip.y + 26);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2 + 26, (grip.y + tip.y) / 2 - 34, tip.x, tip.y);
  ctx.stroke();
  ctx.strokeStyle = "#8a5a33";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(grip.x, grip.y);
  ctx.quadraticCurveTo((grip.x + tip.x) / 2 + 26, (grip.y + tip.y) / 2 - 34, tip.x, tip.y);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = "#c9d4f2";
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 16, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(grip.x + 4, grip.y + 16, 4.5, 0, Math.PI * 2); ctx.fill();
}

function lineTarget(game) {
  if (game.phase === "fight" && game.fight) return { x: game.fight.fishX, y: game.fight.fishY - 6 };
  if (game.bobber) return { x: game.bobber.x, y: game.bobber.y };
  if (game.phase === "landed") return { x: 398, y: 452 };
  return null;
}

function drawLineAndBobber(ctx, game) {
  const tip = rodTipNow(game);
  const target = lineTarget(game);
  if (target) {
    const taut = game.phase === "fight";
    const sag = taut ? 6 + (game.fight ? (1 - game.fight.strain) * 26 : 0) : 34;
    ctx.strokeStyle = taut && game.fight && game.fight.strain > 0.78
      ? "rgba(255,90,80,0.95)" : "rgba(255,255,255,0.88)";
    ctx.lineWidth = taut ? 2.6 : 2;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
    ctx.stroke();
  }
  const b = game.bobber;
  if (b && game.phase !== "fight") {
    const dive = game.phase === "bite" ? 13 : game.phase === "wait" ? Math.sin(game.time * 3.2) * 3.5 : 0;
    if (b.landed) {
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const r = 14 + i * 13 + Math.sin(game.time * 2.4 - i) * 3;
        ctx.beginPath();
        ctx.ellipse(b.x, b.y + 6, r, r * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.save();
    ctx.translate(b.x, b.y + dive);
    ctx.fillStyle = "#e64545";
    ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#fff6e3";
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(0, -24); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(0, -27, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    if (game.phase === "bite") {
      ctx.fillStyle = "#ffdf6b";
      ctx.font = "900 54px Georgia, serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = INK; ctx.lineWidth = 7;
      ctx.strokeText("!", b.x, b.y - 52);
      ctx.fillText("!", b.x, b.y - 52);
    }
  }
  if (game.phase === "charge") {
    // Charge meter + predicted landing arc.
    const power = game.charge;
    const landX = 505 + power * (325 + game.gear.rod * 22);
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.setLineDash([6, 8]);
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + landX) / 2, tip.y - 190 - power * 90, landX, WATER_Y + 14);
    ctx.stroke();
    ctx.setLineDash([]);
    meter(ctx, 470, 640, 300, 22, power, "#7fe0b2", "#ffdf6b", "CAST POWER");
  }
}

function drawFightFish(ctx, game) {
  if (game.phase === "fight" && game.fight) {
    const f = game.fight;
    const len = 118 + f.kg * 13;
    const leaping = f.mood === "leap" || f.fishY < WATER_Y + 30;
    if (leaping) {
      ctx.fillStyle = "rgba(10,30,50,0.3)";
      ctx.beginPath();
      ctx.ellipse(f.fishX, WATER_Y + 22, len * 0.42, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawFish(ctx, f.fishX, f.fishY, len, f.species, {
      flip: true, time: game.time, wagSpeed: f.mood === "run" ? 13 : 8,
      tilt: leaping ? -0.5 : Math.sin(game.time * 2.2) * 0.08,
    });
    // Name tag on the fish: what is on the end of the line.
    const label = `${f.species.name} · ${f.kg.toFixed(1)} kg`;
    ctx.font = "700 19px Georgia, serif";
    const w = ctx.measureText(label).width + 26;
    const lx = Math.min(f.fishX - w / 2, SCENE_W - w - 8);
    const ly = Math.max(96, f.fishY - len * 0.42 - 52);
    ctx.fillStyle = "rgba(18,26,50,0.86)";
    roundRect(ctx, lx, ly, w, 34, 17); ctx.fill();
    ctx.strokeStyle = RARITY[f.species.rarity].color;
    ctx.lineWidth = 2.4;
    roundRect(ctx, lx, ly, w, 34, 17); ctx.stroke();
    ctx.fillStyle = PAPER;
    ctx.textAlign = "center";
    ctx.fillText(label, lx + w / 2, ly + 23);
    drawTension(ctx, game);
  }
  if (game.phase === "landed" && game.landedFish) {
    const lf = game.landedFish;
    const bounce = Math.abs(Math.sin(game.time * 6)) * 16;
    drawFish(ctx, 430, 452 - bounce, 128 + lf.kg * 12, lf.species, {
      flip: true, time: game.time, wagSpeed: 11, tilt: -0.24,
    });
    ctx.font = "900 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.strokeStyle = INK; ctx.lineWidth = 6;
    const text = `+${lf.coins} coins`;
    ctx.strokeText(text, 430, 372 - bounce);
    ctx.fillStyle = GOLD;
    ctx.fillText(text, 430, 372 - bounce);
  }
}

function drawTension(ctx, game) {
  const f = game.fight;
  const x = 452, y = 626, w = 392, h = 30;
  ctx.fillStyle = "rgba(14,20,42,0.88)";
  roundRect(ctx, x - 14, y - 44, w + 28, 92, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.55)";
  ctx.lineWidth = 2;
  roundRect(ctx, x - 14, y - 44, w + 28, 92, 14); ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.font = "800 18px Georgia, serif";
  ctx.textAlign = "left";
  const moodText = f.mood === "run" ? "IT RUNS — RELEASE!" : f.mood === "leap" ? "IT LEAPS — EASE OFF!" : "IT RESTS — HOLD TO REEL!";
  ctx.fillStyle = f.mood === "rest" ? "#7fe0b2" : "#ff9d7a";
  ctx.fillText(moodText, x, y - 16);
  ctx.fillStyle = PAPER;
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round((1 - f.distance) * 100)}% in`, x + w, y - 16);
  // Bar with a red snap zone.
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y, w, h, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, "#57d98d");
  grad.addColorStop(0.62, "#ffd166");
  grad.addColorStop(0.85, "#ff8c5a");
  grad.addColorStop(1, "#ff5040");
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(14, w * Math.min(1, f.strain)), h, 9); ctx.fill();
  ctx.fillStyle = "rgba(255,60,50,0.35)";
  ctx.fillRect(x + w * 0.86, y, w * 0.14, h);
  ctx.fillStyle = INK;
  ctx.font = "800 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("LINE TENSION — red snaps", x + w / 2, y + 20);
}

function drawSplashes(ctx, game) {
  ctx.fillStyle = "rgba(235,248,255,0.9)";
  for (const p of game.splash) {
    ctx.globalAlpha = Math.min(1, p.life * 2);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  ctx.fillStyle = "rgba(14,20,42,0.9)";
  roundRect(ctx, 14, 12, SCENE_W - 28, 66, 16); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.5)";
  ctx.lineWidth = 2;
  roundRect(ctx, 14, 12, SCENE_W - 28, 66, 16); ctx.stroke();
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "900 27px Georgia, serif";
  ctx.fillText("Moonferry Ledger", 32, 54);
  ctx.fillStyle = PAPER;
  ctx.font = "700 19px Georgia, serif";
  const spot = SPOTS[game.spot];
  const hour = HOURS[game.hour];
  ctx.fillText(`${spot.name} · ${hour.name} ${hour.clock}`, 322, 40);
  ctx.font = "600 15.5px Georgia, serif";
  ctx.fillStyle = "#b9c8e8";
  ctx.fillText(spot.note, 322, 64);
  // Casts remaining as a slim bar under the count.
  ctx.textAlign = "right";
  ctx.fillStyle = PAPER;
  ctx.font = "800 19px Georgia, serif";
  ctx.fillText(`Casts ${game.castsLeft}/${CASTS_PER_DAY}`, SCENE_W - 30, 40);
  ctx.fillStyle = "rgba(255,255,255,0.2)";
  roundRect(ctx, SCENE_W - 168, 52, 138, 10, 5); ctx.fill();
  ctx.fillStyle = GOLD;
  roundRect(ctx, SCENE_W - 168, 52, Math.max(8, 138 * game.castsLeft / CASTS_PER_DAY), 10, 5); ctx.fill();
  if (game.combo >= 2) {
    ctx.fillStyle = "rgba(14,20,42,0.88)";
    roundRect(ctx, 16, 92, 148, 38, 19); ctx.fill();
    ctx.strokeStyle = "rgba(255,209,102,0.7)";
    ctx.lineWidth = 2;
    roundRect(ctx, 16, 92, 148, 38, 19); ctx.stroke();
    ctx.fillStyle = "#ffdf6b";
    ctx.font = "900 20px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`COMBO x${game.combo}`, 90, 118);
  }
}

function drawLedger(ctx, game) {
  const x = SCENE_W;
  const g = ctx.createLinearGradient(x, 0, W, 0);
  g.addColorStop(0, "#2a2118");
  g.addColorStop(0.12, "#3d2f1e");
  g.addColorStop(1, "#33271a");
  ctx.fillStyle = g;
  ctx.fillRect(x, 0, W - x, H);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x, 0, 4, H);
  // Paper sheet.
  ctx.fillStyle = PAPER;
  roundRect(ctx, x + 18, 16, W - x - 36, H - 32, 12); ctx.fill();
  ctx.strokeStyle = "rgba(120,90,50,0.5)";
  ctx.lineWidth = 2;
  roundRect(ctx, x + 18, 16, W - x - 36, H - 32, 12); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "900 25px Georgia, serif";
  ctx.fillText("DAY LEDGER", x + (W - x) / 2, 54);
  ctx.font = "italic 600 15px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText("every catch, priced at the dock", x + (W - x) / 2, 78);
  // Day worth + goal bar.
  ctx.fillStyle = INK;
  ctx.font = "900 40px Georgia, serif";
  ctx.fillText(`${game.dayWorth} coins`, x + (W - x) / 2, 124);
  const gx = x + 42, gw = W - x - 84;
  ctx.fillStyle = "rgba(22,33,61,0.14)";
  roundRect(ctx, gx, 138, gw, 18, 9); ctx.fill();
  ctx.fillStyle = game.dayWorth >= DAY_GOAL_COINS ? "#3fae6a" : "#e8a33d";
  roundRect(ctx, gx, 138, Math.max(12, gw * Math.min(1, game.dayWorth / DAY_GOAL_COINS)), 18, 9); ctx.fill();
  ctx.font = "700 15px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText(`goal ${DAY_GOAL_COINS} before docking · purse ${game.coins}`, x + (W - x) / 2, 176);
  ctx.fillText(`caught ${game.caughtCount} · escaped ${game.escapedCount} · best ${game.bestKg.toFixed(1)} kg`,
    x + (W - x) / 2, 198);
  // Ruled lines + entries.
  ctx.strokeStyle = "rgba(120,90,50,0.28)";
  ctx.lineWidth = 1.4;
  const rows = game.ledger.slice(0, 9);
  for (let i = 0; i < 9; i++) {
    const y = 232 + i * 44;
    ctx.beginPath(); ctx.moveTo(x + 34, y + 12); ctx.lineTo(W - 34, y + 12); ctx.stroke();
  }
  if (!rows.length) {
    ctx.fillStyle = "#8a764f";
    ctx.font = "italic 600 17px Georgia, serif";
    ctx.fillText("No catch yet — the page waits.", x + (W - x) / 2, 258);
    ctx.fillText("Cast toward a shadow.", x + (W - x) / 2, 284);
  }
  rows.forEach((e, i) => {
    const y = 232 + i * 44;
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "800 18.5px Georgia, serif";
    ctx.fillText(e.name, x + 36, y);
    ctx.font = "600 14px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.fillText(`${e.kg.toFixed(2)} kg · ${RARITY[e.rarity].label} · ${e.spot}`, x + 36, y + 22 - 12 + 12);
    ctx.textAlign = "right";
    ctx.fillStyle = "#2f7a45";
    ctx.font = "900 21px Georgia, serif";
    ctx.fillText(`+${e.coins}`, W - 36, y + 4);
    ctx.fillStyle = RARITY[e.rarity].color === "#b9c8e8" ? "#7d8fb5" : RARITY[e.rarity].color;
    ctx.beginPath(); ctx.arc(x + 28, y - 6, 4.5, 0, Math.PI * 2); ctx.fill();
  });
  // Footer keys.
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b5a3e";
  ctx.font = "700 15.5px Georgia, serif";
  ctx.fillText("A/D spot · T hour · B shop · J journal", x + (W - x) / 2, H - 42);
  ctx.fillText("SPACE cast / hook / reel", x + (W - x) / 2, H - 20);
}

function drawMessage(ctx, game) {
  if (game.time > game.messageUntil || !game.message) return;
  ctx.font = "800 22px Georgia, serif";
  const w = Math.min(SCENE_W - 60, ctx.measureText(game.message).width + 44);
  const x = (SCENE_W - w) / 2;
  const y = 92;
  ctx.fillStyle = "rgba(14,20,42,0.88)";
  roundRect(ctx, x, y, w, 42, 21); ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,0.6)";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 42, 21); ctx.stroke();
  ctx.fillStyle = PAPER;
  ctx.textAlign = "center";
  ctx.fillText(game.message, SCENE_W / 2, y + 28);
}

export function meter(ctx, x, y, w, h, t, c1, c2, label) {
  ctx.fillStyle = "rgba(14,20,42,0.88)";
  roundRect(ctx, x - 12, y - 34, w + 24, h + 48, 13); ctx.fill();
  ctx.fillStyle = PAPER;
  ctx.font = "800 16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x + w / 2, y - 12);
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);
  ctx.fillStyle = grad;
  roundRect(ctx, x, y, Math.max(12, w * Math.min(1, t)), h, 8); ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
