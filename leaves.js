const connectDB = require('../lib/db');
const Leave = require('../lib/models/Leave');
const { verify } = require('../lib/auth');

module.exports = async (req, res) => {
  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await connectDB();

    if (req.method === 'GET') {
      const query = auth.role === 'faculty' ? { branch: auth.branch } : { studentId: auth.id };
      const leaves = await Leave.find(query).sort({ createdAt: -1 }).lean();
      return res.status(200).json({
        leaves: leaves.map((l) => ({
          id: l._id,
          studentId: l.studentId,
          studentName: l.studentName,
          branch: l.branch,
          from: l.from,
          to: l.to,
          reason: l.reason,
          status: l.status,
          createdAt: new Date(l.createdAt).getTime(),
        })),
      });
    }

    if (req.method === 'POST') {
      if (auth.role !== 'student') return res.status(403).json({ error: 'Only students can apply for leave.' });

      const { from, to, reason } = req.body || {};
      if (!from || !to || !reason) {
        return res.status(400).json({ error: 'Fill in the date range and a reason before submitting.' });
      }
      if (to < from) {
        return res.status(400).json({ error: 'The end date needs to be on or after the start date.' });
      }

      const leave = await Leave.create({
        studentId: auth.id,
        studentName: auth.name,
        branch: auth.branch,
        from,
        to,
        reason,
        status: 'pending',
      });

      return res.status(201).json({
        leave: {
          id: leave._id,
          studentId: leave.studentId,
          studentName: leave.studentName,
          branch: leave.branch,
          from: leave.from,
          to: leave.to,
          reason: leave.reason,
          status: leave.status,
          createdAt: leave.createdAt.getTime(),
        },
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
