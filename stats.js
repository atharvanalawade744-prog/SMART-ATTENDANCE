const connectDB = require('../lib/db');
const Attendance = require('../lib/models/Attendance');
const { verify } = require('../lib/auth');
const { branchBase, seededPct } = require('../lib/seeded');

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}
function lastNDates(n) {
  const out = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    out.push(d);
  }
  return out;
}

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  const { branch, studentId } = req.query;
  if (!branch) return res.status(400).json({ error: 'branch is required' });

  try {
    await connectDB();
    const base = branchBase(branch);

    const docs = await Attendance.find({ branch }).lean();
    const byDate = {};
    docs.forEach((d) => {
      byDate[d.date] = d.records instanceof Map ? Object.fromEntries(d.records) : d.records;
    });

    const floor = studentId ? 0 : 40;

    // ---- daily: last 7 days ----
    const days = lastNDates(7);
    const daily = days.map((d) => {
      const iso = isoDate(d);
      const dayRec = byDate[iso];
      let pct;
      if (studentId) {
        const val = dayRec ? dayRec[studentId] : undefined;
        pct = val === true ? 100 : val === false ? 0 : seededPct(studentId + '-d-' + iso, base - 12, base + 8);
      } else if (dayRec) {
        const vals = Object.values(dayRec);
        pct = vals.length ? Math.round((vals.filter(Boolean).length / vals.length) * 100) : seededPct(branch + '-d-' + iso, base - 9, base + 7);
      } else {
        pct = seededPct(branch + '-d-' + iso, base - 9, base + 7);
      }
      return { label: WEEKDAY[d.getDay()], pct: Math.max(floor, Math.min(100, pct)), iso };
    });

    // ---- monthly: last 12 months ----
    const now = new Date();
    const monthly = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = MONTHN[d.getMonth()];
      let pct;
      if (studentId) {
        pct = seededPct(studentId + '-m-' + d.getFullYear() + '-' + d.getMonth(), base - 10, base + 8);
      } else if (i === 0) {
        const isoPrefix = d.toISOString().slice(0, 7);
        const realDays = Object.keys(byDate).filter((k) => k.startsWith(isoPrefix));
        if (realDays.length) {
          const pcts = realDays.map((k) => {
            const vals = Object.values(byDate[k]);
            return vals.length ? (vals.filter(Boolean).length / vals.length) * 100 : 0;
          });
          pct = Math.round(pcts.reduce((a, c) => a + c, 0) / pcts.length);
        } else {
          pct = seededPct(branch + '-m-' + isoPrefix, base - 8, base + 6);
        }
      } else {
        pct = seededPct(branch + '-m-' + d.getFullYear() + '-' + d.getMonth(), base - 8, base + 6);
      }
      monthly.push({ label, pct: Math.max(floor, Math.min(100, pct)) });
    }

    const today = daily[daily.length - 1].pct;
    const month = studentId ? Math.round(daily.reduce((a, c) => a + c.pct, 0) / daily.length) : monthly[monthly.length - 1].pct;
    const year = Math.round(monthly.reduce((a, c) => a + c.pct, 0) / monthly.length);

    return res.status(200).json({ daily, monthly, today, month, year });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
