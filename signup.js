const bcrypt = require('bcryptjs');
const connectDB = require('../../lib/db');
const User = require('../../lib/models/User');
const RosterStudent = require('../../lib/models/RosterStudent');
const { sign } = require('../../lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name, email, password, role, branch, extra } = req.body || {};

  if (!name || !email || !password || password.length < 4 || !role || !branch) {
    return res.status(400).json({ error: 'Fill in every field — password needs at least 4 characters.' });
  }
  if (!['student', 'faculty'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role.' });
  }

  try {
    await connectDB();

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists — log in instead.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role,
      branch,
      extra: extra || '',
    });

    if (role === 'student') {
      await RosterStudent.create({
        studentId: user._id.toString(),
        name: user.name,
        roll: user.extra || '—',
        branch: user.branch,
      });
    }

    const token = sign(user);
    return res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, branch: user.branch, extra: user.extra },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error. Please try again.' });
  }
};
