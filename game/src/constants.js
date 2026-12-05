// FARLIGHT — one constants table. Every number printed anywhere in the game
// derives from here, so the HUD totals, the ledger rows and the log always
// agree. The four ?shot= states all show this same save.
export const SAVE = {
  ship: 'SS CANTICLE',
  title: 'FARLIGHT',
  day: 4,
  shipTime: '11:26',
  nightfall: '04:12',
  score: 27300,
  best: 31200,
  fuel: 61,
  fuelMax: 100,
  hull: 78,
  salvage: 1940,
  beaconsLit: 4,
  beaconsTotal: 6,
  contractsDone: 9,
  contractsTotal: 14,
};

// The ship's log — identical in every shot. Times are ship-time on DAY 4.
export const LOG = [
  { time: '06:02', text: 'SCAN VESK-2 — DERELICT, +60 SALVAGE' },
  { time: '05:47', text: 'RELAY TOW SIGNED — +40 FUEL' },
  { time: '05:31', text: 'BOARDED DERELICT K-7 — SIGNAL CACHE +85' },
  { time: '05:14', text: 'RODE COMET HALCYON — SAVED 12 FUEL' },
  { time: '04:58', text: 'ANOMALY ORPHEUS — CACHE +85' },
];

// Beacon chain: 6 relays to relight. The first four are lit; 5 and 6 are dark.
export const BEACONS = [
  { n: 1, name: 'VESK ANCHOR', status: 'LIT', cost: 8, reward: '+150 SALVAGE' },
  { n: 2, name: 'HALCYON REACH', status: 'LIT', cost: 10, reward: '+40 FUEL' },
  { n: 3, name: 'ORPHEUS GATE', status: 'LIT', cost: 14, reward: '+200 SALVAGE' },
  { n: 4, name: 'K-7 RELAY', status: 'LIT', cost: 12, reward: 'SECTOR UNLOCKED' },
  { n: 5, name: 'MERIDIAN APPROACH', status: 'DARK', cost: 12, reward: '+250 SALVAGE' },
  { n: 6, name: 'MERIDIAN GATE', status: 'DARK', cost: 16, reward: 'OPENS THE GATE' },
];

// Contracts: 9 done, 5 open. Done rows show PAID (no amount — the salvage
// ledger carries the one payout total, so nothing can disagree).
export const CONTRACTS_DONE = [
  'RELAY TOW', 'ICE-RUN VESK', 'DERELICT SALVAGE K-7', 'SIGNAL CACHE',
  'RESCUE POD', 'CHART ORPHEUS', 'COMET SAMPLE', 'BEACON SWEEP', 'TOW VESK',
];
export const CONTRACTS_OPEN = [
  { name: 'RELAY TOW', due: 'DAY 5', reward: '+40 FUEL', fresh: true },
  { name: 'DERELICT SALVAGE', due: 'DAY 6', reward: '+180 SALVAGE', fresh: false },
  { name: 'RESCUE POD', due: 'DAY 5', reward: '+150 SALVAGE', fresh: false },
  { name: 'ICE-RUN', due: 'DAY 7', reward: '+120 SALVAGE', fresh: false },
  { name: 'CHART HALCYON', due: 'DAY 6', reward: '+110 SALVAGE', fresh: false },
];

// Score build — rows sum to SAVE.score exactly (27,300).
export const SCORE_BUILD = [
  { label: 'BEACONS RELIT 4 × 2,500', value: 10000 },
  { label: 'CONTRACTS DONE 9 × 1,200', value: 10800 },
  { label: 'FINDS LOGGED 5 × 700', value: 3500 },
  { label: 'COMET RIDES 2 × 1,500', value: 3000 },
];

// Salvage build — rows sum to SAVE.salvage exactly (1,940).
export const SALVAGE_BUILD = [
  { label: 'OPENING SALVAGE', value: 1200 },
  { label: 'SCAN VESK-2 — DERELICT', value: 60 },
  { label: 'DERELICT K-7 — SIGNAL CACHE', value: 85 },
  { label: 'ANOMALY ORPHEUS — CACHE', value: 85 },
  { label: 'COMET HALCYON — SALVAGE', value: 40 },
  { label: 'CONTRACT PAYOUTS', value: 470 },
];

// Fuel build — 100 − 79 + 40 = SAVE.fuel exactly (61).
export const FUEL_BUILD = [
  { label: 'TANK AT DAWN', value: 100 },
  { label: 'VESK-2 APPROACH', value: -18 },
  { label: 'K-7 BOARDING', value: -22 },
  { label: 'ORPHEUS SURVEY', value: -27 },
  { label: 'HALCYON SKIM', value: -12 },
  { label: 'RELAY TOW — PAID IN FUEL', value: 40 },
];

// Hull build — 100 − 12 − 10 = SAVE.hull exactly (78).
export const HULL_BUILD = [
  { label: 'HULL AT DAWN', value: 100 },
  { label: 'COMET TAIL SKIM', value: -12 },
  { label: 'ASTEROID FIELD', value: -10 },
];

// The route decision on the cover: two destinations, one fuel figure, one
// deadline — all on screen at once.
export const DECISION = {
  title: 'ROUTE DECISION — BEACON 5 OR THE COMET?',
  option1: {
    key: '1',
    head: 'BURN 12 FUEL — DIRECT TO BEACON 5',
    body: 'ARRIVE NOW · HULL SAFE',
  },
  option2: {
    key: '2',
    head: 'RIDE THE COMET — 0 FUEL · SKIM THE TAIL',
    body: 'HULL −12% RISK · +40 SALVAGE',
  },
  foot: 'THE COMET IS FREE — THE TAIL IS NOT',
};

// Scan answers: SPACE answers with a named find. The first is the fixed
// VESK-2 answer used in shot 2; the rest are live-play finds.
export const SCAN_FINDS = [
  { name: 'VESK-2', kind: 'DERELICT', gain: '+60 SALVAGE' },
  { name: 'ORPHEUS', kind: 'SIGNAL CACHE', gain: '+85 SALVAGE' },
  { name: 'HALCYON WAKE', kind: 'ICE MOON', gain: '+40 SALVAGE' },
  { name: 'K-7 DRIFT', kind: 'RESCUE POD', gain: 'CONTRACT UNLOCKED' },
  { name: 'MERIDIAN RIM', kind: 'ANOMALY', gain: '+85 SALVAGE' },
];

export function sum(rows) {
  return rows.reduce((t, r) => t + r.value, 0);
}

// Sanity: the ledger must agree with the HUD. Throws at boot if it does not.
export function verifySave() {
  const bad = [];
  if (sum(SCORE_BUILD) !== SAVE.score) bad.push('score build');
  if (sum(SALVAGE_BUILD) !== SAVE.salvage) bad.push('salvage build');
  if (sum(FUEL_BUILD) !== SAVE.fuel) bad.push('fuel build');
  if (sum(HULL_BUILD) !== SAVE.hull) bad.push('hull build');
  if (BEACONS.filter((b) => b.status === 'LIT').length !== SAVE.beaconsLit) bad.push('beacons');
  if (CONTRACTS_DONE.length !== SAVE.contractsDone) bad.push('contracts');
  if (bad.length) throw new Error('FARLIGHT save mismatch: ' + bad.join(', '));
}
