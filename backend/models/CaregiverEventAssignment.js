/* backend/models/CaregiverEventAssignment.js */
const mongoose = require('mongoose');

const caregiverEventAssignmentSchema = new mongoose.Schema({
  caregiverId: { type: Number, required: true },
  eventId: { type: Number, required: true },
  role: { type: String, required: true },
  date: { type: String, required: true },
  duration: { type: String, required: true } // e.g., "2 hours"
}, { timestamps: true });

module.exports = mongoose.model('CaregiverEventAssignment', caregiverEventAssignmentSchema);

