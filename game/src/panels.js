// Full-scene panels: the dockside shop, the species journal and the docking
// verdict. They sit over the lake (the ledger stays visible) so a screenshot
// of any of them still shows the day being priced on the right.

import { SPECIES, GEAR, RARITY } from "./species.js";
import { gearPrice, DAY_GOAL_COINS } from "./state.js";
import { SCENE_W, H, roundRect } from "./render.js";
import { drawFish } from "./render-fish.js";

const INK = "#16213d";
const PAPER = "#fff6e3";
const GOLD = "#ffd166";

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(10,16,38,0.62)";
  ctx.fillRect(0, 0, SCENE_W, H);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 72, 108, SCENE_W - 144, H - 196, 18); ctx.fill();
  ctx.strokeStyle = "rgba(120,90,50,0.65)";
  ctx.lineWidth = 3;
  roundRect(ctx, 72, 108, SCENE_W - 144, H - 196, 18); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = "900 36px Georgia, serif";
  ctx.fillText(title, SCENE_W / 2, 162);
  ctx.font = "italic 600 18px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText(subtitle, SCENE_W / 2, 192);
}

export function drawShop(ctx, game) {
  panelShell(ctx, "Dockside Shop", `purse ${game.coins} coins · press 1–4 or click to buy · B to close`);
  GEAR.forEach((row, i) => {
    const x = 116 + (i % 2) * 352;
    const y = 222 + Math.floor(i / 2) * 168;
    const level = game.gear[row.id];
    const price = gearPrice(game, row);
    const afford = price !== null && game.coins >= price;
    ctx.fillStyle = afford ? "#fffdf4" : "#efe6d2";
    roundRect(ctx, x, y, 328, 148, 14); ctx.fill();
    ctx.strokeStyle = game.shopCursor === i ? "#e8a33d" : "rgba(120,90,50,0.45)";
    ctx.lineWidth = game.shopCursor === i ? 4 : 2;
    roundRect(ctx, x, y, 328, 148, 14); ctx.stroke();
    drawGearIcon(ctx, row.icon, x + 52, y + 62, level);
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = "900 24px Georgia, serif";
    ctx.fillText(`${i + 1}. ${row.name}`, x + 104, y + 46);
    ctx.font = "600 17px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.fillText(row.blurb, x + 104, y + 74);
    // Level pips.
    for (let p = 0; p < row.max; p++) {
      ctx.fillStyle = p < level ? "#3fae6a" : "rgba(22,33,61,0.18)";
      ctx.beginPath(); ctx.arc(x + 112 + p * 26, y + 104, 8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.textAlign = "right";
    ctx.font = "900 24px Georgia, serif";
    ctx.fillStyle = price === null ? "#3fae6a" : afford ? "#2f7a45" : "#b0483a";
    ctx.fillText(price === null ? "FINEST" : `${price} coins`, x + 308, y + 128);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#6b5a3e";
  ctx.font = "700 17px Georgia, serif";
  ctx.fillText("Gear changes the cast: rod reels faster, line holds more strain,", SCENE_W / 2, 592);
  ctx.fillText("the lantern lure draws rarer shadows, the deck lamp wakes night fish.", SCENE_W / 2, 618);
}

function drawGearIcon(ctx, icon, x, y, level) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#6b4423";
  ctx.lineCap = "round";
  if (icon === "rod") {
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-26, 34); ctx.quadraticCurveTo(6, -6, 34, -40); ctx.stroke();
    ctx.strokeStyle = "rgba(22,33,61,0.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(34, -40); ctx.quadraticCurveTo(40, -6, 30, 16); ctx.stroke();
    ctx.fillStyle = "#e64545";
    ctx.beginPath(); ctx.arc(30, 20, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c9d4f2";
    ctx.beginPath(); ctx.arc(-14, 22, 9, 0, Math.PI * 2); ctx.fill();
  } else if (icon === "line") {
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#3a6fd8";
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(0, 0, 12 + i * 9, 0.4, Math.PI * 1.75); ctx.stroke();
    }
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.arc(30, -26, 6, 0, Math.PI * 2); ctx.fill();
  } else if (icon === "lure") {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
    glow.addColorStop(0, "rgba(255,209,102,0.9)");
    glow.addColorStop(1, "rgba(255,209,102,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-48, -48, 96, 96);
    ctx.fillStyle = "#f2a541";
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e64545";
    ctx.beginPath(); ctx.arc(-8, -3, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(14, 14, 10, 0.2, 2.6); ctx.stroke();
  } else {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 50);
    glow.addColorStop(0, "rgba(255,190,90,0.95)");
    glow.addColorStop(1, "rgba(255,190,90,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(-52, -52, 104, 104);
    ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 4;
    ctx.strokeRect(-15, -26, 30, 46);
    ctx.beginPath(); ctx.moveTo(-15, -26); ctx.lineTo(0, -42); ctx.lineTo(15, -26); ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath(); ctx.ellipse(0, -2, 9, 14, 0, 0, Math.PI * 2); ctx.fill();
  }
  if (level > 0) {
    ctx.fillStyle = "#3fae6a";
    ctx.font = "900 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText(`Lv${level}`, 0, 58);
  }
  ctx.restore();
}

export function drawJournal(ctx, game) {
  const found = SPECIES.filter((s) => game.journal[s.id]).length;
  panelShell(ctx, "Species Journal",
    `${found} of ${SPECIES.length} species landed · spots and hours decide who visits · J to close`);
  SPECIES.forEach((s, i) => {
    const col = i % 4;
    const row = Math.floor(i / 4);
    const x = 104 + col * 176;
    const y = 216 + row * 132;
    const seen = game.journal[s.id];
    ctx.fillStyle = seen ? "#fffdf4" : "#e9e0ca";
    roundRect(ctx, x, y, 162, 118, 12); ctx.fill();
    ctx.strokeStyle = seen ? RARITY[s.rarity].color : "rgba(120,90,50,0.35)";
    ctx.lineWidth = 2.4;
    roundRect(ctx, x, y, 162, 118, 12); ctx.stroke();
    drawFish(ctx, x + 81, y + 42, 104, s, {
      shadow: !seen, alpha: 0.5, time: game.time, phase: i * 1.3, wagSpeed: 5,
    });
    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = "800 16.5px Georgia, serif";
    ctx.fillText(seen ? s.name : "— not yet —", x + 81, y + 86);
    ctx.font = "600 13.5px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.fillText(seen
      ? `${RARITY[s.rarity].label} · x${seen.count} · best ${seen.bestKg.toFixed(1)} kg`
      : `${RARITY[s.rarity].label} · ${s.price} coins/kg`, x + 81, y + 106);
  });
}

// The end of the crossing: the ledger total against the day's goal.
export function drawDocked(ctx, game) {
  ctx.fillStyle = "rgba(10,16,38,0.66)";
  ctx.fillRect(0, 0, SCENE_W, H);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 142, 128, SCENE_W - 284, 440, 20); ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  roundRect(ctx, 142, 128, SCENE_W - 284, 440, 20); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.font = "900 42px Georgia, serif";
  ctx.fillText(game.won ? "The ferry docks rich!" : "The ferry docks…", SCENE_W / 2, 204);
  ctx.font = "italic 600 20px Georgia, serif";
  ctx.fillStyle = "#6b5a3e";
  ctx.fillText(game.won
    ? "The buyer counts the ledger twice, smiling."
    : `Short of the ${DAY_GOAL_COINS}-coin goal — another crossing, another dawn.`, SCENE_W / 2, 240);
  ctx.fillStyle = INK;
  ctx.font = "900 58px Georgia, serif";
  ctx.fillText(`${game.dayWorth} coins`, SCENE_W / 2, 322);
  ctx.font = "700 21px Georgia, serif";
  ctx.fillText(`caught ${game.caughtCount} · escaped ${game.escapedCount} · best ${game.bestKg.toFixed(2)} kg`,
    SCENE_W / 2, 368);
  const best = game.ledger.slice().sort((a, b) => b.coins - a.coins)[0];
  if (best) {
    ctx.font = "600 19px Georgia, serif";
    ctx.fillStyle = "#6b5a3e";
    ctx.fillText(`prize of the day: ${best.name}, ${best.kg.toFixed(2)} kg, +${best.coins} coins`,
      SCENE_W / 2, 406);
  }
  ctx.fillStyle = "#2f7a45";
  ctx.font = "900 24px Georgia, serif";
  ctx.fillText("Press R to cross again", SCENE_W / 2, 478);
  ctx.fillStyle = "#6b5a3e";
  ctx.font = "600 16.5px Georgia, serif";
  ctx.fillText("Try other spots and hours — the journal remembers every species.", SCENE_W / 2, 512);
}
