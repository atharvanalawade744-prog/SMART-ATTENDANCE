const connectDB = require('../../lib/db');
const Leave = require('../../lib/models/Leave');
const { verify } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'PATCH') return res.status(405).json({ error: 'Method not allowed' });

  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });
  if (auth.role !== 'faculty') return res.status(403).json({ error: 'Only faculty can update leave requests.' });

  const { id } = req.query;
  const { status } = req.body || {};
  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'status must be "approved" or "rejected"' });
  }

  try {
    await connectDB();
    const leave = await Leave.findById(id);
    if (!leave) return res.status(404).json({ error: 'Leave request not found' });
    if (leave.branch !== auth.branch) return res.status(403).json({ error: 'This request belongs to another department.' });

    leave.status = status;
    await leave.save();

    return res.status(200).json({ ok: true, status: leave.status });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
