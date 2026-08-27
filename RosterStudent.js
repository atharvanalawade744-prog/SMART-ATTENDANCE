const mongoose = require('mongoose');

const RosterStudentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true }, // matches User._id for real accounts
  name: { type: String, required: true },
  roll: { type: String, default: '—' },
  branch: { type: String, required: true, index: true },
});

module.exports = mongoose.models.RosterStudent || mongoose.model('RosterStudent', RosterStudentSchema);
