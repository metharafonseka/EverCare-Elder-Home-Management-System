//backend/models/CaregiverAssignment.js
const mongoose = require('mongoose');

const CaregiverAssignmentSchema = new mongoose.Schema({
  assignId: {
    type: Number,
    unique: true,
    required: true,
  },
  caregiverId: {
    type: Number,
    ref: 'caregivers',
    required: true
  },
  residentId: {
    type: Number,
    ref: 'residents',
    required: true
  },
  shift: {
    type: String,
    required: true,
    enum: ['Morning', 'Afternoon', 'Night']
  },
  date: {
    type: Date,
    required: true
  }
}, { timestamps: true });

// Auto-increment recordId starting from 100
CaregiverAssignmentSchema.pre('validate', async function (next) {
  if (this.isNew) {
    const lastRecord = await mongoose.model('CaregiverAssignment').findOne({}).sort({ assignId: -1 });
    this.assignId = lastRecord ? lastRecord.assignId + 1 : 1;
  }
  next();
});

module.exports = mongoose.model('CaregiverAssignment', CaregiverAssignmentSchema);