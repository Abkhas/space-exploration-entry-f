// FARLIGHT — the five interacting systems: fuel, hull, beacon chain, comet
// intercept, contracts, and scans with named finds. Each one is a real
// mechanic in live play, not a number on a panel.
import { SAVE, SCAN_FINDS } from './constants.js';

const BEACON_RANGE = 90;
const COMET_RANGE = 70;

// SPACE — scan answers with a named find. Each scan names a new find in
// turn, logs it, and pays what the find is worth.
export function tryScan(state) {
  if (state.scanCooldown > 0) return;
  state.scanCooldown = 2.5;
  const find = SCAN_FINDS[state.scanIndex % SCAN_FINDS.length];
  state.scanIndex += 1;
  state.scanAnswer = find;
  const gain = parseInt((find.gain.match(/\+(\d+)/) || [0, 0])[1], 10) || 0;
  if (find.gain.includes('SALVAGE')) {
    state.salvage += gain;
    state.score += 700;
  } else if (find.gain.includes('CONTRACT')) {
    state.contractsDone += 0; // a contract is unlocked, not finished
    state.message = 'NEW CONTRACT UNLOCKED — ' + find.name + ' RELAY TOW, DUE DAY 5';
    state.messageT = 4;
  }
  state.log.unshift({ time: shipClock(state), text: `SCAN ${find.name} — ${find.kind}, ${find.gain}` });
  state.log = state.log.slice(0, 6);
}

// B — relight a dark beacon when the ship is close. Relighting extends the
// map, pays salvage, and moves the beacon count the HUD shows.
export function tryRelight(state) {
  const near = state.beacons.find(
    (b) => !b.lit && Math.hypot(state.ship.x - b.x, state.ship.y - b.y) < BEACON_RANGE,
  );
  if (!near) {
    state.message = 'NO DARK BEACON IN RANGE — FLY CLOSER';
    state.messageT = 2.5;
    return;
  }
  if (state.fuel < 12) {
    state.message = 'NOT ENOUGH FUEL TO RELIGHT — 12 NEEDED';
    state.messageT = 2.5;
    return;
  }
  near.lit = true;
  state.fuel -= 12;
  state.salvage += 250;
  state.score += 2500;
  state.beaconsLit += 1;
  state.log.unshift({ time: shipClock(state), text: `BEACON ${near.n} RELIT — +250 SALVAGE` });
  state.log = state.log.slice(0, 6);
  state.message = `BEACON ${near.n} RELIT — THE MAP EXTENDS`;
  state.messageT = 3.5;
}

// 1 / 2 — the route decision. Burning fuel is safe and immediate; riding
// the comet is free, pays salvage, and risks the hull.
export function chooseRoute(state, which) {
  if (which === 1) {
    if (state.fuel < 12) {
      state.message = 'NOT ENOUGH FUEL TO BURN — 12 NEEDED';
      state.messageT = 2.5;
      return;
    }
    state.fuel -= 12;
    state.ship.vx += 130;
    state.ship.vy -= 40;
    state.message = 'BURNING 12 FUEL — DIRECT TO BEACON 5';
    state.messageT = 3;
    state.log.unshift({ time: shipClock(state), text: 'BURNED 12 FUEL — DIRECT TO BEACON 5' });
  } else {
    const comet = nearestComet(state);
    if (!comet) {
      state.message = 'NO COMET IN REACH — WAIT FOR THE NEXT CROSSING';
      state.messageT = 2.5;
      return;
    }
    state.riding = comet.name;
    state.salvage += 40;
    state.score += 1500;
    state.hull = Math.max(5, state.hull - 12);
    state.message = `RIDING COMET ${comet.name} — 0 FUEL · HULL −12% · +40 SALVAGE`;
    state.messageT = 4;
    state.log.unshift({ time: shipClock(state), text: `RODE COMET ${comet.name} — SAVED 12 FUEL` });
    setTimeout(() => { if (state.riding === comet.name) state.riding = null; }, 6000);
  }
  state.log = state.log.slice(0, 6);
}

export function nearestComet(state) {
  let best = null;
  let bestD = COMET_RANGE * 3;
  for (const c of state.comets) {
    const d = Math.hypot(state.ship.x - c.x, state.ship.y - c.y);
    if (d < bestD) { best = c; bestD = d; }
  }
  return best;
}

function shipClock(state) {
  const base = 11 * 60 + 26;
  const t = base + Math.floor(state.time / 60);
  const h = Math.floor(t / 60) % 24;
  const m = t % 60;
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}
