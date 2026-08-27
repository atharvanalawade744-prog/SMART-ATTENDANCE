const connectDB = require('../lib/db');
const RosterStudent = require('../lib/models/RosterStudent');
const { verify } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  const { branch } = req.query;
  if (!branch) return res.status(400).json({ error: 'branch is required' });

  try {
    await connectDB();
    const list = await RosterStudent.find({ branch }).sort({ roll: 1 }).lean();
    return res.status(200).json({ roster: list.map((s) => ({ id: s.studentId, name: s.name, roll: s.roll })) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
