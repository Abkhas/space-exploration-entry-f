// FARLIGHT — the four deterministic ?shot= states. Each is one view of the
// same save (SAVE in constants.js): the same ship, the same figures, the
// same log — four different game states, never one loop photographed four
// times. No Math.random here; every star is seeded.
import { SAVE } from './constants.js';
import { VIEW } from './state.js';
import {
  drawSpace, drawPlanet, drawShip, drawComet, drawDarkFront,
  drawBeacon, drawRoute, drawDerelict, PALETTE,
} from './renderer.js';
import {
  drawTopBar, drawControls, drawResources, drawNightfall, drawLog,
  drawDecision, drawScanAnswer, drawDiscoveryBanner, drawNewContract,
  drawBeaconLedger, drawContractLedger, drawScoreBuild, drawBuilds,
  panel,
} from './hud.js';

// Gas giant VESK PRIME — banded, ringed, stormed, terminator-lit.
export const GIANT_BANDS = [
  { y: -0.75, h: 0.22, color: '#e8c491', alpha: 0.85 },
  { y: -0.45, h: 0.18, color: '#b5763f', alpha: 0.8 },
  { y: -0.15, h: 0.24, color: '#e0a866', alpha: 0.9 },
  { y: 0.2, h: 0.2, color: '#9c5a2e', alpha: 0.8 },
  { y: 0.5, h: 0.22, color: '#d99a5b', alpha: 0.85 },
  { y: 0.78, h: 0.2, color: '#7a4522', alpha: 0.8 },
];

// Shot 1 — COVER: the star map and the route decision. Two destinations,
// the fuel figure and the nightfall marker are all on screen at once.
export function drawShot1(ctx) {
  drawSpace(ctx, 11);
  // The dark front closes from the right edge.
  drawDarkFront(ctx, 1150);
  // Ringed gas giant VESK PRIME, upper right.
  drawPlanet(ctx, 830, 195, 98, {
    bands: GIANT_BANDS, base: '#c98a5a', storm: true,
    ring: { tilt: -0.3, inner: 1.28, outer: 1.95 }, seed: 21,
  });
  // Ice moon VESK-2 below it.
  drawPlanet(ctx, 1010, 345, 34, {
    base: '#9fb8c8', dark: '#0c1620', craters: 9, seed: 31,
  });
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(188, 214, 232, 0.95)';
  ctx.fillText('VESK PRIME', 770, 82);
  ctx.fillText('VESK-2 — ICE MOON', 958, 400);
  // The comet crossing the route.
  drawComet(ctx, 700, 448, 330, 170, { label: 'COMET HALCYON' });
  // Beacon chain: four lit, two dark, along the route to the gate.
  const chain = [
    { x: 300, y: 440, lit: true, label: 'VESK ANCHOR', n: 1 },
    { x: 430, y: 405, lit: true, label: 'HALCYON REACH', n: 2 },
    { x: 560, y: 378, lit: true, label: 'ORPHEUS GATE', n: 3 },
    { x: 690, y: 352, lit: true, label: 'K-7 RELAY', n: 4 },
    { x: 860, y: 322, lit: false, label: 'BEACON 5 — DARK', n: 5 },
    { x: 1130, y: 280, lit: false, label: 'MERIDIAN GATE', n: 6, side: 'left' },
  ];
  drawRoute(ctx, chain.map((b) => ({ x: b.x, y: b.y })));
  for (const b of chain) drawBeacon(ctx, b.x, b.y, b.lit, b.label, b.n, b.side);
  // The ship, between Beacon 4 and Beacon 5, flame on, drifting onward.
  drawShip(ctx, 795, 375, -0.28, {
    scale: 1.15, vector: { x: 65, y: -53 }, label: 'SS CANTICLE',
  });
  drawTopBar(ctx);
  drawNightfall(ctx, 24, 64, 300, 140);
  drawResources(ctx, 936, 64, 320, 190);
  drawLog(ctx, 24, 470, 400, 140);
  drawDecision(ctx, 444, 470, 812, 140);
  // Deadline marker on the map itself, not only in the panel.
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#c9a4ff';
  ctx.fillText('▲ NIGHTFALL 04:12 — THE FRONT IS AT THE GATE', 880, 630);
  drawControls(ctx);
}

// Shot 2 — ORBIT APPROACH: close on the ringed giant and its ice moon,
// thrust flame and drift vector visible, the scan answering.
export function drawShot2(ctx) {
  drawSpace(ctx, 23);
  drawDarkFront(ctx, 1240);
  // The giant fills the right of the frame.
  drawPlanet(ctx, 900, 330, 215, {
    bands: GIANT_BANDS, base: '#c98a5a', storm: true,
    ring: { tilt: -0.28, inner: 1.22, outer: 1.85 }, seed: 21,
  });
  // Ice moon VESK-2, the scan target, with a scan reticle.
  drawPlanet(ctx, 620, 185, 52, {
    base: '#a8c2d4', dark: '#0c1620', craters: 12, seed: 33,
  });
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = 'rgba(127, 212, 255, 0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(620, 185, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 14px Georgia, serif';
  ctx.fillStyle = 'rgba(188, 214, 232, 0.95)';
  ctx.fillText('VESK-2 — ICE MOON · SCAN LOCKED', 520, 100);
  // Asteroid specks drifting between ship and moon.
  ctx.fillStyle = 'rgba(180, 170, 150, 0.8)';
  const rocks = [[480, 300, 4], [540, 340, 3], [700, 260, 5], [760, 420, 3], [420, 380, 4]];
  for (const [x, y, r] of rocks) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
  // The ship, thrusting toward the moon.
  drawShip(ctx, 380, 430, -0.55, {
    scale: 1.35, vector: { x: 150, y: -140 }, label: 'SS CANTICLE',
  });
  // Scan ping from ship to moon.
  ctx.setLineDash([3, 6]);
  ctx.strokeStyle = 'rgba(127, 212, 255, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(420, 400); ctx.lineTo(590, 210); ctx.stroke();
  ctx.setLineDash([]);
  drawTopBar(ctx);
  drawResources(ctx, 24, 64, 320, 190);
  drawScanAnswer(ctx, 24, 270, 460, 108);
  drawLog(ctx, 24, 470, 400, 140);
  // Orbit label bottom right, over the giant's rings.
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 210, 138, 0.95)';
  ctx.fillText('ORBIT APPROACH — VESK PRIME', 880, 630);
  ctx.font = '13px Verdana, Geneva, sans-serif';
  ctx.fillStyle = 'rgba(232, 226, 212, 0.85)';
  ctx.fillText('THE SCAN NAMES WHAT IS THERE', 880, 652);
  drawControls(ctx);
}

// Shot 3 — DISCOVERY LANDING: derelict K-7 boarded, the event banner, the
// log entry naming the find, and the contract it unlocked. HUD totals
// unchanged — a discovery changes the board, not the save.
export function drawShot3(ctx) {
  drawSpace(ctx, 37);
  // The derelict fills the right two thirds, lit from within.
  drawDerelict(ctx, 560, 130, 620, 420);
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(188, 214, 232, 0.95)';
  ctx.fillText('DERELICT K-7 — DEAD FOR YEARS, HOLD STILL FULL', 580, 210);
  // The ship docked at the open hatch.
  drawShip(ctx, 800, 290, 0.5, { scale: 0.9, flame: false });
  ctx.font = '600 13px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 226, 212, 0.9)';
  ctx.fillText('SS CANTICLE — DOCKED', 660, 262);
  // A sliver of the giant behind the ship, so it still reads as space.
  drawPlanet(ctx, 210, 330, 62, {
    bands: GIANT_BANDS, base: '#c98a5a', seed: 21,
  });
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = 'rgba(232, 226, 212, 0.8)';
  ctx.fillText('VESK PRIME — BEHIND US', 140, 410);
  drawDarkFront(ctx, 1250);
  drawTopBar(ctx);
  drawDiscoveryBanner(ctx, 320, 64, 600);
  drawResources(ctx, 936, 64, 320, 190);
  drawNewContract(ctx, 24, 64, 280, 96);
  // The board changed: Beacon 5 is now reachable — a dashed lane from the
  // derelict toward the gate, clear of the panels.
  drawRoute(ctx, [{ x: 900, y: 300 }, { x: 1150, y: 300 }], 'rgba(127, 212, 168, 0.7)');
  drawBeacon(ctx, 1150, 300, false, '', 6);
  ctx.font = '600 12px Georgia, serif';
  ctx.fillStyle = 'rgba(255, 150, 140, 0.9)';
  ctx.textAlign = 'center';
  ctx.fillText('MERIDIAN GATE', 1150, 332);
  ctx.textAlign = 'left';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = '#7fd4a8';
  ctx.fillText('CACHE CHARTS A SAFE LANE TO THE GATE', 830, 250);
  drawLog(ctx, 24, 470, 400, 140, 2);
  // Contract strip: the new job, in the open.
  panel(ctx, 444, 470, 812, 140);
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('WHAT THE CACHE UNLOCKED', 460, 496);
  ctx.font = '700 20px Georgia, serif';
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('★  RELAY TOW — DUE DAY 5 — PAYS +40 FUEL', 460, 528);
  ctx.font = '14px Verdana, Geneva, sans-serif';
  ctx.fillStyle = PALETTE.text;
  ctx.fillText('A relay adrift past K-7 needs a tow before nightfall. The cache names it;', 460, 556);
  ctx.fillText('the tow pays in fuel — the one thing the run is short of.', 460, 578);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('DISCOVERIES CHANGE THE BOARD — THE SAVE DOES NOT MOVE', 460, 600);
  drawControls(ctx);
}

// Shot 4 — LEDGER VIEW: the beacon ledger, contracts with due dates, the
// score build, and where every number comes from. Same save, star-map mini.
export function drawShot4(ctx) {
  drawSpace(ctx, 47);
  drawTopBar(ctx);
  // Title + mini star map.
  ctx.font = '700 22px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText("SHIP'S LEDGER — DAY 4 · SS CANTICLE", 24, 88);
  ctx.font = '14px Verdana, Geneva, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('EVERY NUMBER BELOW IS THE LIVE SAVE — THE SAME IN ALL FOUR SHOTS · NIGHTFALL 04:12', 24, 110);
  // Mini map: the Hush, the beacon chain, the ship, the front.
  panel(ctx, 936, 64, 320, 60);
  ctx.font = '700 12px Georgia, serif';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('THE HUSH — STAR MAP', 952, 84);
  const mini = [
    { x: 960, y: 104, lit: true }, { x: 1000, y: 100, lit: true },
    { x: 1040, y: 96, lit: true }, { x: 1080, y: 92, lit: true },
    { x: 1120, y: 88, lit: false }, { x: 1160, y: 84, lit: false },
  ];
  drawRoute(ctx, mini.map((b) => ({ x: b.x, y: b.y })));
  for (const b of mini) {
    ctx.fillStyle = b.lit ? '#ffd28a' : '#ff6a5e';
    ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#e8e2d4';
  ctx.beginPath(); ctx.arc(1058, 108, 5, 0, Math.PI * 2); ctx.fill();
  ctx.font = '11px Verdana, Geneva, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('SHIP', 1068, 112);
  ctx.fillStyle = 'rgba(168, 110, 255, 0.6)';
  ctx.fillRect(1224, 72, 18, 44);
  // Tables.
  drawBeaconLedger(ctx, 24, 130, 560, 260);
  drawContractLedger(ctx, 696, 130, 560, 272);
  drawScoreBuild(ctx, 24, 410, 560, 210);
  drawBuilds(ctx, 696, 418, 560, 210);
  drawControls(ctx);
}

export const SHOTS = { 1: drawShot1, 2: drawShot2, 3: drawShot3, 4: drawShot4 };
export const SHOT_TITLES = {
  1: 'COVER — STAR MAP + ROUTE DECISION',
  2: 'ORBIT APPROACH — SCAN ANSWER',
  3: 'DISCOVERY LANDING — DERELICT K-7',
  4: 'LEDGER — BEACONS · CONTRACTS · SCORE',
};
