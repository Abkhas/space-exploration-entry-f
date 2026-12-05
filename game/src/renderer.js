// FARLIGHT — the hand-written canvas renderer. No libraries: every planet,
// ring, nebula and ship is drawn from gradients, arcs and paths, so the
// scene reads as a place in space, not a dashboard. All randomness is
// seeded, so a ?shot= render is identical every time.
import { VIEW } from './state.js';

// Deterministic RNG (mulberry32) — one seed per scene, same stars each run.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PALETTE = {
  space: '#04060e',
  nebulaBlue: 'rgba(58, 84, 160, 0.20)',
  nebulaViolet: 'rgba(112, 62, 160, 0.18)',
  nebulaTeal: 'rgba(40, 120, 140, 0.14)',
  amber: '#ffb454',
  amberDim: '#c98a3a',
  amberBright: '#ffd28a',
  cyan: '#7fd4ff',
  ice: '#bcd6e8',
  panel: 'rgba(6, 10, 22, 0.82)',
  panelEdge: 'rgba(255, 180, 84, 0.55)',
  text: '#e8e2d4',
  muted: '#9a94a8',
  danger: '#ff6a5e',
  darkFront: 'rgba(20, 8, 44, 0.9)',
};

export function drawSpace(ctx, seed, w = VIEW.w, h = VIEW.h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#05070f');
  g.addColorStop(0.55, '#04060e');
  g.addColorStop(1, '#070512');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Nebula wash — three soft clouds so the black is never flat.
  nebula(ctx, 300, 180, 420, PALETTE.nebulaBlue);
  nebula(ctx, 980, 520, 480, PALETTE.nebulaViolet);
  nebula(ctx, 760, 120, 360, PALETTE.nebulaTeal);
  // Parallax starfield: far faint dust, near bright stars with flares.
  const r = rng(seed);
  for (let i = 0; i < 260; i++) {
    const x = r() * w, y = r() * h, s = r();
    ctx.fillStyle = s > 0.92 ? 'rgba(255, 240, 210, 0.95)' : s > 0.7 ? 'rgba(190, 215, 255, 0.8)' : 'rgba(255,255,255,0.45)';
    const sz = s > 0.95 ? 2.4 : s > 0.8 ? 1.6 : 1;
    ctx.fillRect(x, y, sz, sz);
    if (s > 0.97) starFlare(ctx, x, y, 9 + r() * 8);
  }
  for (let i = 0; i < 40; i++) {
    const x = r() * w, y = r() * h;
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x, y, 1, 1);
  }
}

function nebula(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function starFlare(ctx, x, y, len) {
  ctx.strokeStyle = 'rgba(255, 240, 210, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - len, y); ctx.lineTo(x + len, y);
  ctx.moveTo(x, y - len); ctx.lineTo(x, y + len);
  ctx.stroke();
}

// A shaded sphere with a terminator: light falls from lightAngle, the far
// side sinks into dark. Bands give a gas giant its weather.
export function drawPlanet(ctx, x, y, r, opts = {}) {
  const {
    bands = null, base = '#c98a5a', dark = '#241408',
    lightAngle = -0.6, ring = null, craters = 0, seed = 7,
  } = opts;
  ctx.save();
  // Disc.
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = base;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  if (bands) {
    const rr = rng(seed);
    for (const b of bands) {
      ctx.fillStyle = b.color;
      ctx.globalAlpha = b.alpha;
      const bh = r * b.h;
      ctx.fillRect(x - r, y - r + r * (1 + b.y) - bh / 2, r * 2, bh);
      // Wobble the band edge so it reads as weather, not stripes.
      ctx.globalAlpha = b.alpha * 0.5;
      for (let i = 0; i < 5; i++) {
        const wy = y - r + r * (1 + b.y) + (rr() - 0.5) * bh * 0.8;
        ctx.beginPath();
        ctx.ellipse(x + (rr() - 0.5) * r, wy, r * (0.25 + rr() * 0.4), bh * 0.22, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }
  if (craters) {
    const rr = rng(seed + 3);
    for (let i = 0; i < craters; i++) {
      const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * r * 0.82;
      const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d;
      const cr = r * (0.05 + rr() * 0.09);
      ctx.fillStyle = 'rgba(60, 80, 100, 0.35)';
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(230, 240, 250, 0.25)';
      ctx.beginPath(); ctx.arc(cx - cr * 0.3, cy - cr * 0.3, cr * 0.55, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Terminator: a radial gradient centred toward the light, dark beyond.
  const lx = x + Math.cos(lightAngle) * r * 0.9;
  const ly = y + Math.sin(lightAngle) * r * 0.9;
  const tg = ctx.createRadialGradient(lx, ly, r * 0.1, x, y, r * 1.45);
  tg.addColorStop(0, 'rgba(255, 230, 190, 0.28)');
  tg.addColorStop(0.45, 'rgba(0,0,0,0)');
  tg.addColorStop(0.75, 'rgba(2, 2, 10, 0.55)');
  tg.addColorStop(1, 'rgba(1, 1, 8, 0.92)');
  ctx.fillStyle = tg;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Storm spot on giants.
  if (opts.storm) {
    ctx.fillStyle = 'rgba(214, 96, 48, 0.55)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.32, r * 0.22, r * 0.12, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 180, 120, 0.35)';
    ctx.beginPath(); ctx.ellipse(x + r * 0.3, y + r * 0.32, r * 0.13, r * 0.06, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // Rings: back half, then disc, then front half — drawn by the caller order.
  if (ring) drawRings(ctx, x, y, r, ring);
  // Limb light — a thin warm rim on the lit side.
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r - 1.5, lightAngle - 1.1, lightAngle + 1.1);
  ctx.stroke();
  ctx.restore();
}

function drawRings(ctx, x, y, r, ring) {
  const { tilt = -0.32, inner = 1.25, outer = 1.9 } = ring;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1, 0.32);
  const g = ctx.createRadialGradient(0, 0, r * inner, 0, 0, r * outer);
  g.addColorStop(0, 'rgba(220, 190, 140, 0.05)');
  g.addColorStop(0.35, 'rgba(232, 204, 158, 0.75)');
  g.addColorStop(0.55, 'rgba(120, 90, 60, 0.35)');
  g.addColorStop(0.8, 'rgba(240, 214, 170, 0.6)');
  g.addColorStop(1, 'rgba(240, 214, 170, 0.02)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * outer, 0, Math.PI * 2);
  ctx.arc(0, 0, r * inner, 0, Math.PI * 2, true);
  ctx.fill();
  ctx.restore();
}

// The ship: a slim dart silhouette with amber windows, engine flame, and a
// dashed drift vector showing where it is really going.
export function drawShip(ctx, x, y, angle, opts = {}) {
  const { scale = 1, flame = true, vector = null, label = null } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (vector) {
    ctx.setLineDash([7, 7]);
    ctx.strokeStyle = 'rgba(127, 212, 255, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(vector.x, vector.y);
    ctx.stroke();
    ctx.setLineDash([]);
    // Arrowhead.
    const va = Math.atan2(vector.y, vector.x);
    ctx.fillStyle = 'rgba(127, 212, 255, 0.9)';
    ctx.beginPath();
    ctx.moveTo(vector.x, vector.y);
    ctx.lineTo(vector.x - 12 * Math.cos(va - 0.35), vector.y - 12 * Math.sin(va - 0.35));
    ctx.lineTo(vector.x - 12 * Math.cos(va + 0.35), vector.y - 12 * Math.sin(va + 0.35));
    ctx.closePath(); ctx.fill();
  }
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  if (flame) {
    const fg = ctx.createLinearGradient(-34, 0, -78, 0);
    fg.addColorStop(0, 'rgba(255, 220, 140, 0.95)');
    fg.addColorStop(0.5, 'rgba(255, 150, 60, 0.75)');
    fg.addColorStop(1, 'rgba(255, 90, 30, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-32, -7); ctx.lineTo(-78, 0); ctx.lineTo(-32, 7);
    ctx.closePath(); ctx.fill();
  }
  // Hull — long dart with a stepped spine.
  const hull = ctx.createLinearGradient(-30, -10, 30, 10);
  hull.addColorStop(0, '#5a6274');
  hull.addColorStop(0.5, '#aab2c4');
  hull.addColorStop(1, '#3c4356');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(44, 0); ctx.lineTo(10, -9); ctx.lineTo(-28, -8);
  ctx.lineTo(-36, -3); ctx.lineTo(-36, 3); ctx.lineTo(-28, 8);
  ctx.lineTo(10, 9); ctx.closePath(); ctx.fill();
  // Spine + amber windows.
  ctx.fillStyle = '#2c3242';
  ctx.fillRect(-22, -2.5, 44, 5);
  ctx.fillStyle = '#ffd28a';
  ctx.fillRect(18, -2, 8, 4);
  ctx.fillRect(4, -2, 6, 4);
  ctx.fillStyle = '#ff6a5e';
  ctx.beginPath(); ctx.arc(-30, 0, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (label) {
    ctx.font = '600 13px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 226, 212, 0.9)';
    ctx.fillText(label, x + 52, y - 30);
  }
}

// A comet: bright head, tapered tail of ice and dust along its path.
export function drawComet(ctx, x, y, tx, ty, opts = {}) {
  const { label = null, headR = 7 } = opts;
  const dx = x - tx, dy = y - ty;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len, ny = dx / len;
  const tail = ctx.createLinearGradient(x, y, tx, ty);
  tail.addColorStop(0, 'rgba(190, 225, 255, 0.85)');
  tail.addColorStop(0.35, 'rgba(140, 190, 240, 0.35)');
  tail.addColorStop(1, 'rgba(140, 190, 240, 0)');
  ctx.fillStyle = tail;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(tx + nx * 16, ty + ny * 16);
  ctx.lineTo(tx - nx * 16, ty - ny * 16);
  ctx.closePath(); ctx.fill();
  // Dust specks in the tail.
  const r = rng(99);
  ctx.fillStyle = 'rgba(200, 225, 255, 0.5)';
  for (let i = 0; i < 14; i++) {
    const t = r();
    const px = x + (tx - x) * t + (r() - 0.5) * 26 * t;
    const py = y + (ty - y) * t + (r() - 0.5) * 26 * t;
    ctx.fillRect(px, py, 1.6, 1.6);
  }
  const hg = ctx.createRadialGradient(x, y, 0, x, y, headR * 3);
  hg.addColorStop(0, 'rgba(255,255,255,0.95)');
  hg.addColorStop(0.3, 'rgba(190, 225, 255, 0.6)');
  hg.addColorStop(1, 'rgba(190, 225, 255, 0)');
  ctx.fillStyle = hg;
  ctx.beginPath(); ctx.arc(x, y, headR * 3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eef6ff';
  ctx.beginPath(); ctx.arc(x, y, headR, 0, Math.PI * 2); ctx.fill();
  if (label) {
    ctx.font = '600 13px Georgia, serif';
    ctx.fillStyle = 'rgba(190, 225, 255, 0.95)';
    ctx.fillText(label, x + 16, y - 14);
  }
}

// The dark front: NIGHTFALL, a black wall advancing from the frame edge
// with a violet glow on its leading edge.
export function drawDarkFront(ctx, edgeX, w = VIEW.w, h = VIEW.h) {
  const g = ctx.createLinearGradient(edgeX - 90, 0, edgeX + 40, 0);
  g.addColorStop(0, 'rgba(30, 12, 60, 0)');
  g.addColorStop(0.55, 'rgba(60, 24, 110, 0.45)');
  g.addColorStop(0.8, 'rgba(10, 4, 24, 0.95)');
  g.addColorStop(1, 'rgba(4, 2, 10, 1)');
  ctx.fillStyle = g;
  ctx.fillRect(edgeX - 90, 0, w - edgeX + 90, h);
  ctx.strokeStyle = 'rgba(168, 110, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(edgeX, 0); ctx.lineTo(edgeX, h); ctx.stroke();
  ctx.strokeStyle = 'rgba(168, 110, 255, 0.25)';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(edgeX, 0); ctx.lineTo(edgeX, h); ctx.stroke();
}

// A beacon: lit amber with a halo, or dark and hollow. Label goes right of
// the dot by default, or left of it (side 'left') near the frame edge.
export function drawBeacon(ctx, x, y, lit, label, n, side = 'right') {
  if (lit) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
    g.addColorStop(0, 'rgba(255, 180, 84, 0.9)');
    g.addColorStop(0.4, 'rgba(255, 180, 84, 0.28)');
    g.addColorStop(1, 'rgba(255, 180, 84, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd28a';
    ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 106, 94, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(255, 106, 94, 0.55)';
    ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = lit ? 'rgba(255, 210, 138, 0.95)' : 'rgba(255, 150, 140, 0.9)';
  if (side === 'left') {
    ctx.textAlign = 'right';
    ctx.fillText(label, x - 12, y + 4);
    ctx.textAlign = 'left';
  } else {
    ctx.fillText(label, x + 12, y + 4);
  }
  if (n) {
    ctx.font = '700 11px Georgia, serif';
    ctx.fillStyle = 'rgba(232, 226, 212, 0.75)';
    ctx.fillText('B' + n, x - 4, y - 12);
  }
}

// Dashed route line through a list of points.
export function drawRoute(ctx, points, color = 'rgba(255, 180, 84, 0.6)') {
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  points.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();
  ctx.setLineDash([]);
}

// The derelict K-7: a broken hull, dark plates with lit windows, one
// amber-lit open hatch spilling warm light into the cold.
export function drawDerelict(ctx, x, y, w, h) {
  ctx.save();
  // Hull plates — top-lit, so the slab reads as a solid object, not a void.
  const hullGrad = ctx.createLinearGradient(x, y, x, y + h);
  hullGrad.addColorStop(0, '#33405280');
  hullGrad.addColorStop(0.5, '#232c3a');
  hullGrad.addColorStop(1, '#141a24');
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.15);
  ctx.lineTo(x + w * 0.55, y);
  ctx.lineTo(x + w, y + h * 0.3);
  ctx.lineTo(x + w * 0.92, y + h);
  ctx.lineTo(x + w * 0.2, y + h * 0.92);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(140, 160, 190, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Lighter plate patches, so the hull has structure at a glance.
  ctx.fillStyle = 'rgba(200, 215, 235, 0.06)';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.15, y + h * 0.3); ctx.lineTo(x + w * 0.42, y + h * 0.2);
  ctx.lineTo(x + w * 0.45, y + h * 0.5); ctx.lineTo(x + w * 0.18, y + h * 0.55);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w * 0.6, y + h * 0.55); ctx.lineTo(x + w * 0.85, y + h * 0.45);
  ctx.lineTo(x + w * 0.88, y + h * 0.8); ctx.lineTo(x + w * 0.62, y + h * 0.85);
  ctx.closePath(); ctx.fill();
  // Plate seams.
  ctx.strokeStyle = 'rgba(150, 170, 200, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.2, y + h * 0.2); ctx.lineTo(x + w * 0.75, y + h * 0.55);
  ctx.moveTo(x + w * 0.45, y + h * 0.08); ctx.lineTo(x + w * 0.5, y + h * 0.85);
  ctx.moveTo(x + w * 0.1, y + h * 0.6); ctx.lineTo(x + w * 0.85, y + h * 0.75);
  ctx.stroke();
  // Lit windows — a dead ship with a few lights still on.
  ctx.fillStyle = 'rgba(255, 180, 84, 0.85)';
  const wins = [
    [0.3, 0.32], [0.38, 0.3], [0.52, 0.62], [0.6, 0.58],
    [0.72, 0.68], [0.34, 0.7], [0.78, 0.4],
  ];
  for (const [fx, fy] of wins) {
    ctx.fillRect(x + w * fx, y + h * fy, 7, 4);
  }
  // Cold rim light on the top edge.
  ctx.strokeStyle = 'rgba(127, 212, 255, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.15);
  ctx.lineTo(x + w * 0.55, y);
  ctx.lineTo(x + w, y + h * 0.3);
  ctx.stroke();
  // The open hatch — warm interior light.
  const hx = x + w * 0.62, hy = y + h * 0.42;
  const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, 190);
  glow.addColorStop(0, 'rgba(255, 190, 100, 0.85)');
  glow.addColorStop(0.35, 'rgba(255, 160, 70, 0.28)');
  glow.addColorStop(1, 'rgba(255, 160, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(hx - 190, hy - 190, 380, 380);
  ctx.fillStyle = '#2a1a08';
  ctx.beginPath(); ctx.arc(hx, hy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffb454';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(hx, hy, 46, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd28a';
  ctx.beginPath(); ctx.arc(hx, hy, 30, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(120, 60, 10, 0.5)';
  ctx.beginPath(); ctx.arc(hx - 8, hy - 6, 12, 0, Math.PI * 2); ctx.fill();
  // Broken antenna and debris.
  ctx.strokeStyle = 'rgba(160, 180, 205, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + w * 0.8, y + h * 0.18); ctx.lineTo(x + w * 0.95, y - 24); ctx.stroke();
  ctx.fillStyle = 'rgba(255, 210, 138, 0.9)';
  ctx.beginPath(); ctx.arc(x + w * 0.95, y - 26, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
