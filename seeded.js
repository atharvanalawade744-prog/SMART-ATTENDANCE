// Deterministic "looks-great-instantly" demo percentages, blended with real
// recorded attendance once it exists. Mirrors the original frontend-only logic
// exactly, so charts don't visually change when the backend takes over.

const BRANCH_BASE = {
  entc: 88,
  cse: 92,
  ce: 81,
  aids: 90,
  mech: 85,
};

function branchBase(code) {
  return BRANCH_BASE[code] ?? 85;
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return h;
}

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededPct(seedStr, min, max) {
  const r = mulberry32(hashStr(seedStr))();
  return Math.round(min + r * (max - min));
}

module.exports = { branchBase, seededPct };
