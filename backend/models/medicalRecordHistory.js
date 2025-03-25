// models/medicalRecordHistory.js
const mongoose = require('mongoose');

const medicalRecordHistorySchema = new mongoose.Schema({
  historyId: {
    type: Number,
    unique: true,
    required: true,
  },
  recordId: {
    type: Number,
    required: true,
    ref: 'medicalrecords',
  },
  residentId: {
    type: Number,
    required: true,
    ref: 'residents',
  },
  diagnosis: {
    type: [String], 
    default: []
  },
  allergies: {
    type: [String], 
    default: []
  },
  treatmentPlan: {
    type: String,
    required: true,
  },
  doctor: {
    type: String,
    required: true,
  },
  pastMedicalHistory: {
    type: String,
  },
  additionalNotes: {
    type: String,
  },
  dateCreated: {
    type: Date,
    required: true,
  },
  dateUpdated: {
    type: Date,
    default: () => new Date().toISOString().split('T')[0],
  },
});

medicalRecordHistorySchema.pre('validate', async function (next) {
  if (this.isNew) {
    const lastHistory = await mongoose.model('medicalrecordhistories').findOne({}).sort({ historyId: -1 });
    this.historyId = lastHistory ? lastHistory.historyId + 1 : 1;
  }
  next();
});

module.exports = mongoose.model('medicalrecordhistories', medicalRecordHistorySchema);