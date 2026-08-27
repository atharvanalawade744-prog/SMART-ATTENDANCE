const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  branch: { type: String, required: true },
  date: { type: String, required: true }, // ISO yyyy-mm-dd
  records: { type: Map, of: Boolean, default: {} }, // studentId -> present(true)/absent(false)
});

AttendanceSchema.index({ branch: 1, date: 1 }, { unique: true });

module.exports = mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema);
