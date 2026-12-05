// FARLIGHT — live game state: the ship, the run, and the keyboard.
// The ?shot= states are fixed renders of SAVE; this file is the playable
// game underneath them.
import { SAVE } from './constants.js';
import { tryScan, tryRelight, chooseRoute } from './systems.js';

export const VIEW = { w: 1280, h: 720 };

export function newState() {
  return {
    // Ship physics: position, velocity, heading. Thrust is inertial drift.
    ship: { x: 520, y: 330, vx: 0, vy: 0, angle: -0.35, thrusting: false },
    fuel: SAVE.fuel,
    hull: SAVE.hull,
    salvage: SAVE.salvage,
    score: SAVE.score,
    beaconsLit: SAVE.beaconsLit,
    contractsDone: SAVE.contractsDone,
    // Nightfall countdown, in seconds of ship time remaining.
    nightfall: 4 * 60 + 12,
    day: SAVE.day,
    // Comets cross on fixed schedules; riding one is free but risky.
    comets: [
      { name: 'HALCYON', x: 700, y: 448, vx: -26, vy: -14, period: 90, t: 0 },
      { name: 'VESK WAKE', x: 150, y: 280, vx: 30, vy: 18, period: 120, t: 40 },
    ],
    // Relight a beacon by stopping close to it and pressing B.
    beacons: [
      { n: 5, x: 860, y: 322, lit: false },
      { n: 6, x: 1130, y: 280, lit: false },
    ],
    scanCooldown: 0,
    scanAnswer: null, // { name, kind, gain } — the last SPACE answer
    scanIndex: 0, // cycles SCAN_FINDS so every scan names a new find
    riding: null, // comet name while riding its tail
    log: [], // live log lines, newest first
    message: null, // transient centre message
    messageT: 0,
    keys: {},
    paused: false,
    time: 0,
  };
}

// Keyboard: WASD thrust, SPACE scan, B relight beacon, 1/2 route choice,
// C contracts, R restart the run.
export function bindInput(state, canvas) {
  const down = (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    state.keys[e.code] = true;
    if (e.code === 'Space') tryScan(state);
    if (e.code === 'KeyB') tryRelight(state);
    if (e.code === 'Digit1') chooseRoute(state, 1);
    if (e.code === 'Digit2') chooseRoute(state, 2);
    if (e.code === 'KeyR') Object.assign(state, newState());
  };
  const up = (e) => { state.keys[e.code] = false; };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('click', () => canvas.focus());
  return () => {
    window.removeEventListener('keydown', down);
    window.removeEventListener('keyup', up);
  };
}

// Per-frame update: thrust, drag, fuel burn, comet motion, nightfall.
export function update(state, dt) {
  state.time += dt;
  if (state.paused) return;
  state.nightfall = Math.max(0, state.nightfall - dt);
  state.scanCooldown = Math.max(0, state.scanCooldown - dt);
  state.messageT = Math.max(0, state.messageT - dt);
  if (state.messageT === 0) state.message = null;

  const s = state.ship;
  const ax = (state.keys.KeyD || state.keys.ArrowRight ? 1 : 0) - (state.keys.KeyA || state.keys.ArrowLeft ? 1 : 0);
  const ay = (state.keys.KeyS || state.keys.ArrowDown ? 1 : 0) - (state.keys.KeyW || state.keys.ArrowUp ? 1 : 0);
  s.thrusting = ax !== 0 || ay !== 0;
  if (s.thrusting && state.fuel > 0) {
    const len = Math.hypot(ax, ay) || 1;
    s.vx += (ax / len) * 90 * dt;
    s.vy += (ay / len) * 90 * dt;
    s.angle = Math.atan2(ay, ax);
    state.fuel = Math.max(0, state.fuel - 1.6 * dt);
  }
  // Gentle drag so the ship settles; space is never quite still.
  s.vx *= Math.pow(0.4, dt);
  s.vy *= Math.pow(0.4, dt);
  s.x = Math.min(VIEW.w - 20, Math.max(20, s.x + s.vx * dt));
  s.y = Math.min(VIEW.h - 20, Math.max(70, s.y + s.vy * dt));

  for (const c of state.comets) {
    c.t += dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    if (c.x < -80 || c.x > VIEW.w + 80 || c.y < -80 || c.y > VIEW.h + 80) {
      c.x = c.vx > 0 ? -60 : VIEW.w + 60;
      c.y = 90 + ((c.t * 37) % 420);
    }
    // Riding: the ship is carried by the tail, free, at hull risk.
    if (state.riding === c.name) {
      s.x = Math.min(VIEW.w - 20, Math.max(20, c.x + 26));
      s.y = Math.min(VIEW.h - 20, Math.max(70, c.y + 10));
      s.vx = c.vx; s.vy = c.vy;
      if (Math.random() < dt * 0.12) state.hull = Math.max(5, state.hull - 1);
    }
  }
}

export function fmt(n) {
  return n.toLocaleString('en-US');
}

export function fmtNightfall(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
}
