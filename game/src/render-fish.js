// Drawing a fish that looks like its species: body gradient, pattern, fins,
// tail wag and (for the catfish) whiskers. Used for shadows under the water,
// the leaping fish on the line, the landed catch and the journal grid.

export function drawFish(ctx, x, y, length, species, opts = {}) {
  const flip = opts.flip ? -1 : 1;
  const wag = Math.sin((opts.time || 0) * (opts.wagSpeed || 7) + (opts.phase || 0)) * 0.16;
  const tilt = opts.tilt || 0;
  const h = length * (species.eel ? 0.16 : species.pike ? 0.2 : 0.34);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt * flip);
  ctx.scale(flip, 1);
  if (opts.shadow) ctx.globalAlpha = opts.alpha ?? 0.4;

  const bodyGrad = ctx.createLinearGradient(0, -h, 0, h);
  if (opts.shadow) {
    bodyGrad.addColorStop(0, "#0a2438");
    bodyGrad.addColorStop(1, "#06182a");
  } else {
    bodyGrad.addColorStop(0, species.body[0]);
    bodyGrad.addColorStop(0.55, species.body[1]);
    bodyGrad.addColorStop(1, shade(species.body[1], -34));
  }

  // Tail fin, wagging.
  ctx.save();
  ctx.translate(-length * 0.46, 0);
  ctx.rotate(wag);
  ctx.fillStyle = opts.shadow ? "#0a2438" : species.fin;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-length * 0.24, -h * 0.95);
  ctx.quadraticCurveTo(-length * 0.13, 0, -length * 0.24, h * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Body.
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-length * 0.5, 0);
  ctx.quadraticCurveTo(-length * 0.18, -h, length * 0.22, -h * 0.82);
  ctx.quadraticCurveTo(length * 0.5, -h * 0.28, length * 0.52, 0);
  ctx.quadraticCurveTo(length * 0.5, h * 0.3, length * 0.2, h * 0.85);
  ctx.quadraticCurveTo(-length * 0.2, h, -length * 0.5, 0);
  ctx.fill();

  if (!opts.shadow) drawPattern(ctx, length, h, species);

  // Dorsal + pectoral fins.
  ctx.fillStyle = opts.shadow ? "#0a2438" : species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.12, -h * 0.78);
  ctx.quadraticCurveTo(length * 0.04, -h * 1.45, length * 0.2, -h * 0.72);
  ctx.quadraticCurveTo(length * 0.02, -h * 0.55, -length * 0.12, -h * 0.78);
  ctx.fill();
  ctx.save();
  ctx.translate(length * 0.16, h * 0.34);
  ctx.rotate(0.5 + wag * 0.7);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.3, length * 0.07, h * 0.42, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (species.whiskers && !opts.shadow) {
    ctx.strokeStyle = "rgba(230,238,255,0.85)";
    ctx.lineWidth = Math.max(1.4, length * 0.012);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(length * 0.48, h * 0.12 * s);
      ctx.quadraticCurveTo(length * 0.66, h * 0.5 * s, length * 0.8, h * 0.34 * s);
      ctx.stroke();
    }
  }

  // Eye + gill + mouth.
  if (!opts.shadow) {
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(length * 0.36, -h * 0.22, Math.max(2.4, length * 0.045), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#14213d";
    ctx.beginPath(); ctx.arc(length * 0.38, -h * 0.22, Math.max(1.3, length * 0.024), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,30,55,0.35)";
    ctx.lineWidth = Math.max(1.2, length * 0.014);
    ctx.beginPath();
    ctx.arc(length * 0.24, 0, h * 0.62, -1.1, 1.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(length * 0.5, h * 0.08, length * 0.05, 0.4, 2.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPattern(ctx, length, h, species) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-length * 0.5, 0);
  ctx.quadraticCurveTo(-length * 0.18, -h, length * 0.22, -h * 0.82);
  ctx.quadraticCurveTo(length * 0.5, -h * 0.28, length * 0.52, 0);
  ctx.quadraticCurveTo(length * 0.5, h * 0.3, length * 0.2, h * 0.85);
  ctx.quadraticCurveTo(-length * 0.2, h, -length * 0.5, 0);
  ctx.clip();
  const dark = "rgba(18,28,52,0.34)";
  if (species.pattern === "stripe") {
    ctx.fillStyle = dark;
    ctx.fillRect(-length * 0.52, -h * 0.16, length * 1.06, h * 0.34);
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(-length * 0.52, h * 0.2, length * 1.06, h * 0.16);
  } else if (species.pattern === "bands") {
    ctx.fillStyle = dark;
    for (let i = 0; i < 5; i++) {
      const bx = -length * 0.38 + i * length * 0.17;
      ctx.beginPath();
      ctx.ellipse(bx, 0, length * 0.045, h * 1.05, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === "spots" || species.pattern === "glowdots") {
    const glow = species.pattern === "glowdots";
    for (let i = 0; i < 26; i++) {
      const px = -length * 0.44 + ((i * 37) % 90) / 100 * length * 0.92;
      const py = Math.sin(i * 2.7) * h * 0.55;
      ctx.fillStyle = glow ? "rgba(255,209,102,0.95)" : dark;
      if (glow) { ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 9; }
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.6, length * 0.02), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  } else if (species.pattern === "scales") {
    ctx.strokeStyle = "rgba(255,255,255,0.4)";
    ctx.lineWidth = Math.max(1, length * 0.01);
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const px = -length * 0.42 + col * length * 0.11 + (row % 2) * length * 0.05;
        const py = -h * 0.55 + row * h * 0.36;
        ctx.beginPath();
        ctx.arc(px, py, length * 0.055, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (species.pattern === "patches") {
    ctx.fillStyle = "rgba(224,90,40,0.75)";
    const blobs = [[-0.3, -0.3, 0.16], [-0.02, 0.28, 0.2], [0.24, -0.34, 0.13], [0.05, -0.05, 0.1]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.ellipse(bx * length, by * h, br * length, br * length * 0.62, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Belly light.
  const belly = ctx.createLinearGradient(0, 0, 0, h);
  belly.addColorStop(0, "rgba(255,255,255,0)");
  belly.addColorStop(1, "rgba(255,255,255,0.38)");
  ctx.fillStyle = belly;
  ctx.fillRect(-length * 0.55, 0, length * 1.1, h);
  ctx.restore();
}

// Lighten or darken a #rrggbb colour by a flat amount (for bellies and hills).
export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amount));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (n & 255) + amount));
  return `rgb(${r},${g},${b})`;
}
