// FARLIGHT — boot and frame loop. Live play runs the full game; ?shot=1..4
// renders one fixed, deterministic state for the screenshots.
import { verifySave } from './constants.js';
import { newState, bindInput, update, VIEW } from './state.js';
import { SHOTS, GIANT_BANDS } from './shots.js';
import { drawSpace, drawShip, drawComet, drawBeacon, drawRoute, drawDarkFront } from './renderer.js';
import {
  drawTopBar, drawControls, drawResources, drawNightfall, drawLog,
  drawDecision, panel,
} from './hud.js';
import { SAVE } from './constants.js';
import { fmt, fmtNightfall } from './state.js';

verifySave();

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
const canvas = document.getElementById('game');
canvas.width = VIEW.w;
canvas.height = VIEW.h;
const ctx = canvas.getContext('2d');

if (SHOTS[shot]) {
  // Deterministic screenshot state — one render, no loop, no input.
  document.title = 'FARLIGHT — shot ' + shot;
  SHOTS[shot](ctx);
} else {
  // Live play.
  const state = newState();
  state.log = [
    { time: '06:02', text: 'SCAN VESK-2 — DERELICT, +60 SALVAGE' },
    { time: '05:47', text: 'RELAY TOW SIGNED — +40 FUEL' },
    { time: '05:31', text: 'BOARDED DERELICT K-7 — SIGNAL CACHE +85' },
    { time: '05:14', text: 'RODE COMET HALCYON — SAVED 12 FUEL' },
    { time: '04:58', text: 'ANOMALY ORPHEUS — CACHE +85' },
  ];
  bindInput(state, canvas);
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(state, dt);
    drawLive(ctx, state);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// Live view: the map, the ship, comets, beacons, the panels. The HUD reads
// the live state, so thrust, scans and relights move the figures.
function drawLive(ctx, state) {
  drawSpace(ctx, 11);
  drawDarkFront(ctx, 1150);
  // VESK PRIME and its ice moon anchor the map, as in the cover.
  drawPlanet(ctx, 830, 195, 98, {
    bands: GIANT_BANDS, base: '#c98a5a', storm: true,
    ring: { tilt: -0.3, inner: 1.28, outer: 1.95 }, seed: 21,
  });
  drawPlanet(ctx, 1010, 345, 34, {
    base: '#9fb8c8', dark: '#0c1620', craters: 9, seed: 31,
  });
  // Beacon chain on the map.
  const chain = [
    { x: 300, y: 440, lit: true }, { x: 430, y: 405, lit: true },
    { x: 560, y: 378, lit: true }, { x: 690, y: 352, lit: true },
    ...state.beacons.map((b) => ({ x: b.x, y: b.y, lit: b.lit })),
  ];
  drawRoute(ctx, chain.map((b) => ({ x: b.x, y: b.y })));
  chain.forEach((b, i) => {
    const names = ['VESK ANCHOR', 'HALCYON REACH', 'ORPHEUS GATE', 'K-7 RELAY', 'BEACON 5', 'MERIDIAN GATE'];
    drawBeacon(ctx, b.x, b.y, b.lit, names[i], i + 1);
  });
  for (const c of state.comets) {
    drawComet(ctx, c.x, c.y, c.x - c.vx * 6, c.y - c.vy * 6, { label: 'COMET ' + c.name });
  }
  drawShip(ctx, state.ship.x, state.ship.y, state.ship.angle, {
    scale: 1.15, flame: state.ship.thrusting,
    vector: { x: state.ship.vx * 0.9, y: state.ship.vy * 0.9 },
    label: 'SS CANTICLE',
  });
  drawTopBar(ctx, 1280, { score: state.score, best: Math.max(SAVE.best, state.score) });
  drawNightfall(ctx, 24, 64, 300, 140, fmtNightfall(state.nightfall));
  drawResourcesLive(ctx, state);
  drawLogLive(ctx, state);
  drawDecision(ctx, 444, 470, 812, 140);
  if (state.scanAnswer) {
    drawScanAnswerLive(ctx, state);
  }
  if (state.message) {
    ctx.font = '700 17px Georgia, serif';
    ctx.fillStyle = '#ffd28a';
    const w = ctx.measureText(state.message).width;
    ctx.fillStyle = 'rgba(6, 10, 22, 0.85)';
    ctx.fillRect(640 - w / 2 - 14, 420, w + 28, 34);
    ctx.strokeStyle = 'rgba(255, 180, 84, 0.6)';
    ctx.strokeRect(640 - w / 2 - 14, 420, w + 28, 34);
    ctx.fillStyle = '#ffd28a';
    ctx.fillText(state.message, 640 - w / 2, 443);
  }
  drawControls(ctx);
}

function drawResourcesLive(ctx, state) {
  // Same panel as the fixed shots, but reading the live figures.
  panel(ctx, 936, 64, 320, 190);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffb454';
  ctx.fillText('SS CANTICLE — RESOURCES', 952, 90);
  barLive(ctx, 952, 108, 288, 'FUEL', `${Math.floor(state.fuel)}/${SAVE.fuelMax}`, state.fuel / SAVE.fuelMax, '#ffb454');
  barLive(ctx, 952, 142, 288, 'HULL', `${Math.floor(state.hull)}%`, state.hull / 100, '#7fd4a8');
  const rows = [
    ['SALVAGE', fmt(state.salvage)],
    ['BEACONS', `${state.beaconsLit}/${SAVE.beaconsTotal} RELIT`],
    ['CONTRACTS', `${state.contractsDone}/${SAVE.contractsTotal} DONE`],
  ];
  let ry = 180;
  for (const [k, v] of rows) {
    ctx.font = '13px Verdana, Geneva, sans-serif';
    ctx.fillStyle = '#9a94a8';
    ctx.fillText(k, 952, ry);
    ctx.font = '700 15px Georgia, serif';
    ctx.fillStyle = '#ffd28a';
    ctx.fillText(v, 1240 - ctx.measureText(v).width, ry);
    ry += 24;
  }
}

function barLive(ctx, x, y, w, label, value, frac, color) {
  ctx.font = '13px Verdana, Geneva, sans-serif';
  ctx.fillStyle = '#9a94a8';
  ctx.fillText(label, x, y);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffd28a';
  ctx.fillText(value, x + w - ctx.measureText(value).width, y);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y + 7, w, 8);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 7, w * Math.max(0, Math.min(1, frac)), 8);
}

function drawLogLive(ctx, state) {
  panel(ctx, 24, 470, 400, 140);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#ffb454';
  ctx.fillText("SHIP'S LOG — WHAT WAS FOUND", 40, 496);
  let ly = 520;
  for (const e of state.log.slice(0, 5)) {
    ctx.font = '700 12px Georgia, serif';
    ctx.fillStyle = '#7fd4ff';
    ctx.fillText(e.time, 40, ly);
    ctx.font = '12.5px Verdana, Geneva, sans-serif';
    ctx.fillStyle = '#e8e2d4';
    ctx.fillText(e.text, 86, ly);
    ly += 19;
  }
}

function drawScanAnswerLive(ctx, state) {
  const f = state.scanAnswer;
  panel(ctx, 24, 270, 460, 108, 'rgba(127, 212, 255, 0.6)');
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#7fd4ff';
  ctx.fillText('SCAN ANSWER — ' + f.name, 40, 296);
  ctx.font = '700 26px Georgia, serif';
  ctx.fillStyle = '#ffd28a';
  ctx.fillText(`${f.kind} — ${f.gain}`, 40, 332);
  ctx.font = '12.5px Verdana, Geneva, sans-serif';
  ctx.fillStyle = '#e8e2d4';
  ctx.fillText('THE SCAN NAMES WHAT IS THERE — FLY TO IT', 40, 358);
}
