const bcrypt = require('bcryptjs');
const connectDB = require('../../lib/db');
const User = require('../../lib/models/User');
const { sign } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { email, password, role } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ error: 'No matching account. Check the email and password, or sign up.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'No matching account. Check the email and password, or sign up.' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ error: `This account is registered as ${user.role}. Switch role on the gate to continue.` });
    }

    const token = sign(user);
    return res.status(200).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch, extra: user.extra },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
