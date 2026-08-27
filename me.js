const connectDB = require('../lib/db');
const User = require('../lib/models/User');
const { verify } = require('../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const auth = verify(req);
  if (!auth) return res.status(401).json({ error: 'Unauthorized' });

  try {
    await connectDB();
    const user = await User.findById(auth.id).lean();
    if (!user) return res.status(404).json({ error: 'Account not found' });

    return res.status(200).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch, extra: user.extra },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error.' });
  }
};
