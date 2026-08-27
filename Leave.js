const mongoose = require('mongoose');

const LeaveSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, index: true },
    studentName: { type: String, required: true },
    branch: { type: String, required: true, index: true },
    from: { type: String, required: true }, // ISO yyyy-mm-dd
    to: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Leave || mongoose.model('Leave', LeaveSchema);
