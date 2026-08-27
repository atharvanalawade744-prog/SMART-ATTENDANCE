/* eslint-disable no-console */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../lib/models/User');
const RosterStudent = require('../lib/models/RosterStudent');

const BRANCHES = [
  { code: 'entc', short: 'E&TC' },
  { code: 'cse', short: 'CSE' },
  { code: 'ce', short: 'CE' },
  { code: 'aids', short: 'AI&DS' },
  { code: 'mech', short: 'MECH' },
];

const NAME_POOL = [
  'Aarav Patil', 'Sanika Joshi', 'Om Kadam', 'Riya Deshpande', 'Yash Shinde',
  'Sneha Gaikwad', 'Kunal Pawar', 'Prachi Kale', 'Aditya More', 'Vaishnavi Chavan',
  'Rohan Jadhav', 'Manasi Salunkhe', 'Tejas Nikam', 'Pooja Wagh', 'Siddharth Bhoir',
];

const DEMO_ACCOUNTS = [
  { name: 'Prof. S. R. Kulkarni', email: 'faculty@college.edu', password: 'pass1234', role: 'faculty', branch: 'cse', extra: 'Data Structures' },
  { name: 'Isha Bhosale', email: 'student@college.edu', password: 'pass1234', role: 'student', branch: 'entc', extra: 'ENTC2026-021' },
];

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Set MONGODB_URI (in .env or your shell) before running the seed script.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB.');

  for (const acc of DEMO_ACCOUNTS) {
    const existing = await User.findOne({ email: acc.email });
    if (existing) {
      console.log('Demo account already exists:', acc.email);
      continue;
    }
    const passwordHash = await bcrypt.hash(acc.password, 10);
    const user = await User.create({ ...acc, passwordHash });
    if (acc.role === 'student') {
      await RosterStudent.create({ studentId: user._id.toString(), name: user.name, roll: acc.extra, branch: acc.branch });
    }
    console.log('Created demo account:', acc.email, '/ password:', acc.password);
  }

  for (let bi = 0; bi < BRANCHES.length; bi++) {
    const b = BRANCHES[bi];
    const count = await RosterStudent.countDocuments({ branch: b.code });
    if (count > 0) {
      console.log(`Roster already seeded for ${b.code} (${count} students).`);
      continue;
    }
    for (let i = 0; i < 8; i++) {
      const nm = NAME_POOL[(bi * 8 + i) % NAME_POOL.length];
      const roll = `${b.short.replace(/[^A-Za-z]/g, '')}2026-${(i + 1).toString().padStart(3, '0')}`;
      await RosterStudent.create({ studentId: `${b.code}-mock-${i}`, name: nm, roll, branch: b.code });
    }
    console.log(`Seeded 8 mock students for ${b.code}.`);
  }

  console.log('Seeding complete.');
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
