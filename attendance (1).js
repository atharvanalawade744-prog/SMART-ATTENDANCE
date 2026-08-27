const connectDB = require('../lib/db');
const Attendance = require('../lib/models/Attendance');
const { verify } = require('../lib/auth');

module.exports = async (req, res) => {
  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await connectDB();

    if (req.method === 'GET') {
      const { branch, date } = req.query;
      if (!branch || !date) return res.status(400).json({ error: 'branch and date are required' });

      const doc = await Attendance.findOne({ branch, date }).lean();
      const records = doc ? (doc.records instanceof Map ? Object.fromEntries(doc.records) : doc.records) : {};
      return res.status(200).json({ records });
    }

    if (req.method === 'POST') {
      if (auth.role !== 'faculty') return res.status(403).json({ error: 'Only faculty can record attendance.' });

      const { branch, date, records } = req.body || {};
      if (!branch || !date || !records || typeof records !== 'object') {
        return res.status(400).json({ error: 'branch, date and records are required' });
      }

      await Attendance.findOneAndUpdate(
        { branch, date },
        { branch, date, records },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
