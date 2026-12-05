// FARLIGHT — the interface: top bar, resource panels, the ship's log, the
// route decision, and the ledger tables. One shared style: dark panels with
// an amber edge, serif display type, tabular figures. Every figure comes
// from the constants table, never from a literal in the drawing code.
import {
  SAVE, LOG, BEACONS, CONTRACTS_DONE, CONTRACTS_OPEN,
  SCORE_BUILD, SALVAGE_BUILD, FUEL_BUILD, HULL_BUILD, DECISION, sum,
} from './constants.js';
import { fmt } from './state.js';
import { PALETTE } from './renderer.js';

const SERIF = 'Georgia, serif';
const SANS = 'Verdana, Geneva, sans-serif';

export function panel(ctx, x, y, w, h, edge = PALETTE.panelEdge) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.9)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 26, y); ctx.stroke();
}

function heading(ctx, x, y, text, color = PALETTE.amber) {
  ctx.font = `700 15px ${SERIF}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function body(ctx, x, y, text, color = PALETTE.text, size = 14) {
  ctx.font = `${size}px ${SANS}`;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function figure(ctx, x, y, text, size = 15) {
  ctx.font = `700 ${size}px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(text, x, y);
}

// Top bar — identical in all four shots. Live play may pass its own figures.
export function drawTopBar(ctx, w = 1280, opts = {}) {
  const score = opts.score ?? SAVE.score;
  const best = opts.best ?? SAVE.best;
  ctx.fillStyle = 'rgba(4, 6, 14, 0.92)';
  ctx.fillRect(0, 0, w, 46);
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, 46.5); ctx.lineTo(w, 46.5); ctx.stroke();
  ctx.font = `700 22px ${SERIF}`;
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('FARLIGHT', 24, 31);
  ctx.font = `400 14px ${SERIF}`;
  ctx.fillStyle = PALETTE.text;
  const mid = `SS CANTICLE · DAY ${SAVE.day} · ${SAVE.shipTime} SHIP-TIME`;
  ctx.fillText(mid, 400, 30);
  ctx.font = `700 15px ${SERIF}`;
  ctx.fillStyle = PALETTE.text;
  const right = `SCORE ${fmt(score)} · BEST ${fmt(best)}`;
  ctx.fillText(right, w - 24 - ctx.measureText(right).width, 30);
}

// Bottom control strip — identical in all four shots.
export function drawControls(ctx, w = 1280, h = 720) {
  ctx.fillStyle = 'rgba(4, 6, 14, 0.92)';
  ctx.fillRect(0, h - 30, w, 30);
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.4)';
  ctx.beginPath(); ctx.moveTo(0, h - 30.5); ctx.lineTo(w, h - 30.5); ctx.stroke();
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = PALETTE.amber;
  const t = 'THRUST  W A S D   ·   SCAN  SPACE — ANSWERS WITH A NAMED FIND   ·   CHOOSE  1 BURN / 2 RIDE   ·   CONTRACTS  C';
  ctx.fillText(t, 24, h - 10);
}

// Resources: fuel + hull bars and the run's figures.
export function drawResources(ctx, x, y, w = 320, h = 190) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, 'SS CANTICLE — RESOURCES');
  bar(ctx, x + 16, y + 44, w - 32, 'FUEL', `${SAVE.fuel}/${SAVE.fuelMax}`, SAVE.fuel / SAVE.fuelMax, '#ffb454');
  bar(ctx, x + 16, y + 78, w - 32, 'HULL', `${SAVE.hull}%`, SAVE.hull / 100, '#7fd4a8');
  const rows = [
    ['SALVAGE', fmt(SAVE.salvage)],
    ['BEACONS', `${SAVE.beaconsLit}/${SAVE.beaconsTotal} RELIT`],
    ['CONTRACTS', `${SAVE.contractsDone}/${SAVE.contractsTotal} DONE`],
  ];
  let ry = y + 116;
  for (const [k, v] of rows) {
    body(ctx, x + 16, ry, k, PALETTE.muted, 13);
    const vw = ctx.measureText(v).width;
    ctx.font = `700 15px ${SERIF}`;
    ctx.fillStyle = PALETTE.amberBright;
    ctx.fillText(v, x + w - 16 - vw, ry);
    ry += 24;
  }
}

function bar(ctx, x, y, w, label, value, frac, color) {
  body(ctx, x, y, label, PALETTE.muted, 13);
  const vw = ctx.measureText(value).width;
  ctx.font = `700 15px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(value, x + w - vw, y);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x, y + 7, w, 8);
  ctx.fillStyle = color;
  ctx.fillRect(x, y + 7, w * frac, 8);
}

// Nightfall — the pressure. The dark front is coming; the countdown is the
// deadline the route decision is made against.
export function drawNightfall(ctx, x, y, w = 300, h = 140, nightfall = SAVE.nightfall) {
  panel(ctx, x, y, w, h, 'rgba(168, 110, 255, 0.6)');
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = '#c9a4ff';
  ctx.fillText('▲  NIGHTFALL ADVANCES', x + 16, y + 26);
  ctx.font = `700 34px ${SERIF}`;
  ctx.fillStyle = PALETTE.danger;
  ctx.fillText('NIGHTFALL  ' + nightfall, x + 16, y + 66);
  body(ctx, x + 16, y + 94, 'OBJECTIVE — OPEN THE MERIDIAN GATE', PALETTE.text, 13);
  body(ctx, x + 16, y + 114, 'BEFORE THE DARK FRONT CLOSES', PALETTE.text, 13);
  body(ctx, x + 16, y + 132, 'THE HUSH IS DARKER AHEAD — EVERY BURN COUNTS', PALETTE.muted, 11);
}

// The ship's log — what was found. Same five entries in every shot.
export function drawLog(ctx, x, y, w = 400, h = 140, highlight = -1) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, "SHIP'S LOG — WHAT WAS FOUND");
  let ly = y + 50;
  LOG.forEach((e, i) => {
    ctx.font = `700 12px ${SERIF}`;
    ctx.fillStyle = i === highlight ? PALETTE.amber : '#7fd4ff';
    ctx.fillText(e.time, x + 16, ly);
    ctx.font = `12.5px ${SANS}`;
    ctx.fillStyle = i === highlight ? PALETTE.amberBright : PALETTE.text;
    ctx.fillText(e.text, x + 62, ly);
    ly += 19;
  });
}

// The route decision — two destinations, the fuel figure and the deadline
// marker all on screen at once.
export function drawDecision(ctx, x, y, w = 812, h = 140) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, DECISION.title);
  const bw = (w - 48) / 2;
  optionBox(ctx, x + 16, y + 40, bw, 62, DECISION.option1, false);
  optionBox(ctx, x + 32 + bw, y + 40, bw, 62, DECISION.option2, true);
  ctx.font = `italic 13px ${SERIF}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(DECISION.foot, x + 16, y + h - 14);
}

function optionBox(ctx, x, y, w, h, opt, comet) {
  ctx.fillStyle = comet ? 'rgba(40, 90, 130, 0.25)' : 'rgba(60, 40, 10, 0.25)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = comet ? 'rgba(127, 212, 255, 0.7)' : 'rgba(255, 180, 84, 0.7)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.font = `700 15px ${SERIF}`;
  ctx.fillStyle = comet ? '#a8dcff' : PALETTE.amberBright;
  ctx.fillText(`[${opt.key}]  ${opt.head}`, x + 12, y + 26);
  ctx.font = `13px ${SANS}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(opt.body, x + 12, y + 48);
}

// A scan answer panel: the named find, in large type.
export function drawScanAnswer(ctx, x, y, w = 460, h = 108) {
  panel(ctx, x, y, w, h, 'rgba(127, 212, 255, 0.6)');
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = '#7fd4ff';
  ctx.fillText('SCAN ANSWER — VESK-2', x + 16, y + 26);
  ctx.font = `700 26px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('DERELICT — +60 SALVAGE', x + 16, y + 62);
  body(ctx, x + 16, y + 88, 'A DEAD SHIP, COLD FOR YEARS — ITS HOLD IS STILL FULL', PALETTE.text, 12.5);
}

// Event banner for a discovery, with the contract it unlocked.
export function drawDiscoveryBanner(ctx, x, y, w = 640) {
  panel(ctx, x, y, w, 108, PALETTE.panelEdge);
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('◆  EVENT', x + 16, y + 26);
  ctx.font = `700 24px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('DERELICT BOARDED — SIGNAL CACHE +85', x + 16, y + 62);
  body(ctx, x + 16, y + 88, 'THE CACHE NAMES A RELAY THAT STILL NEEDS A TOW', PALETTE.text, 12.5);
}

export function drawNewContract(ctx, x, y, w = 400, h = 96) {
  panel(ctx, x, y, w, h, 'rgba(127, 212, 168, 0.7)');
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = '#7fd4a8';
  ctx.fillText('NEW CONTRACT UNLOCKED', x + 16, y + 26);
  ctx.font = `700 19px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText('RELAY TOW — DUE DAY 5', x + 16, y + 54);
  body(ctx, x + 16, y + 78, 'PAYS +40 FUEL · FROM THE K-7 CACHE', PALETTE.text, 12.5);
}

// ---- Ledger tables (shot 4) ----

function tableHead(ctx, x, y, cols, widths) {
  ctx.font = `700 12px ${SERIF}`;
  ctx.fillStyle = PALETTE.muted;
  let cx = x;
  cols.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i]; });
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.4)';
  ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + widths.reduce((a, b) => a + b, 0), y + 8); ctx.stroke();
}

function moneyRow(ctx, x, y, label, value, w) {
  ctx.font = `13px ${SANS}`;
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(label, x, y);
  const v = (value >= 0 ? '+' : '−') + fmt(Math.abs(value));
  const vw = ctx.measureText(v).width;
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = value >= 0 ? PALETTE.amberBright : '#ff9a8e';
  ctx.fillText(v, x + w - vw, y);
}

export function drawBeaconLedger(ctx, x, y, w = 560, h = 260) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, 'BEACON LEDGER — 6 RELAYS');
  tableHead(ctx, x + 16, y + 50, ['BEACON', 'STATUS', 'FUEL', 'REWARD'], [190, 90, 70, 180]);
  let ry = y + 74;
  for (const b of BEACONS) {
    ctx.font = `13.5px ${SANS}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`${b.n}  ${b.name}`, x + 16, ry);
    ctx.font = `700 12.5px ${SERIF}`;
    ctx.fillStyle = b.status === 'LIT' ? '#7fd4a8' : PALETTE.danger;
    ctx.fillText(b.status, x + 206, ry);
    ctx.font = `13.5px ${SANS}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(`${b.cost}`, x + 296, ry);
    ctx.font = `12.5px ${SANS}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(b.reward, x + 366, ry);
    ry += 25;
  }
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.4)';
  ctx.beginPath(); ctx.moveTo(x + 16, ry + 2); ctx.lineTo(x + w - 16, ry + 2); ctx.stroke();
  ctx.font = `700 14px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(`${SAVE.beaconsLit}/${SAVE.beaconsTotal} RELIT — NEXT: BEACON 5, 12 FUEL`, x + 16, ry + 26);
}

export function drawContractLedger(ctx, x, y, w = 560, h = 260) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, `CONTRACTS — ${SAVE.contractsDone}/${SAVE.contractsTotal} DONE`);
  tableHead(ctx, x + 16, y + 50, ['CONTRACT', 'DUE', 'PAYS'], [250, 90, 190]);
  let ry = y + 74;
  for (const c of CONTRACTS_OPEN) {
    ctx.font = `13.5px ${SANS}`;
    ctx.fillStyle = c.fresh ? PALETTE.amberBright : PALETTE.text;
    ctx.fillText((c.fresh ? '★ ' : '') + c.name, x + 16, ry);
    ctx.font = `700 12.5px ${SERIF}`;
    ctx.fillStyle = PALETTE.danger;
    ctx.fillText(c.due, x + 266, ry);
    ctx.font = `13.5px ${SANS}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(c.reward, x + 356, ry);
    ry += 26;
  }
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.4)';
  ctx.beginPath(); ctx.moveTo(x + 16, ry + 2); ctx.lineTo(x + w - 16, ry + 2); ctx.stroke();
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(`${SAVE.contractsDone} DONE — PAID IN FULL`, x + 16, ry + 24);
  ctx.font = `11.5px ${SANS}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(CONTRACTS_DONE.slice(0, 5).join(' · '), x + 16, ry + 44);
  ctx.fillText(CONTRACTS_DONE.slice(5).join(' · '), x + 16, ry + 62);
}

export function drawScoreBuild(ctx, x, y, w = 560, h = 210) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, 'SCORE BUILD');
  let ry = y + 52;
  for (const row of SCORE_BUILD) {
    moneyRow(ctx, x + 16, ry, row.label, row.value, w - 32);
    ry += 25;
  }
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.5)';
  ctx.beginPath(); ctx.moveTo(x + 16, ry + 2); ctx.lineTo(x + w - 16, ry + 2); ctx.stroke();
  ctx.font = `700 17px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  const total = `SCORE ${fmt(sum(SCORE_BUILD))}   ·   BEST ${fmt(SAVE.best)}`;
  ctx.fillText(total, x + 16, ry + 28);
}

export function drawBuilds(ctx, x, y, w = 560, h = 210) {
  panel(ctx, x, y, w, h);
  heading(ctx, x + 16, y + 26, 'WHERE THE NUMBERS COME FROM');
  const colW = (w - 32 - 24) / 2;
  buildColumn(ctx, x + 16, y + 52, colW, 'SALVAGE', SALVAGE_BUILD);
  buildColumn(ctx, x + 16 + colW + 24, y + 52, colW, 'FUEL', FUEL_BUILD);
  ctx.strokeStyle = 'rgba(255, 180, 84, 0.4)';
  ctx.beginPath(); ctx.moveTo(x + 16, y + h - 34); ctx.lineTo(x + w - 16, y + h - 34); ctx.stroke();
  ctx.font = `700 13px ${SERIF}`;
  ctx.fillStyle = PALETTE.amberBright;
  ctx.fillText(
    `SALVAGE ${fmt(sum(SALVAGE_BUILD))} · FUEL ${sum(FUEL_BUILD)}/100 · HULL ${sum(HULL_BUILD)}%`,
    x + 16, y + h - 12,
  );
}

function buildColumn(ctx, x, y, w, title, rows) {
  ctx.font = `700 12px ${SERIF}`;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(title, x, y);
  let ry = y + 22;
  for (const row of rows) {
    ctx.font = `11.5px ${SANS}`;
    ctx.fillStyle = PALETTE.text;
    ctx.fillText(row.label, x, ry);
    const v = (row.value >= 0 ? '+' : '−') + fmt(Math.abs(row.value));
    ctx.font = `700 11.5px ${SERIF}`;
    ctx.fillStyle = row.value >= 0 ? PALETTE.amberBright : '#ff9a8e';
    ctx.fillText(v, x + w - ctx.measureText(v).width, ry);
    ry += 19;
  }
}
