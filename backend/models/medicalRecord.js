const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
  recordId: {
    type: Number,
    unique: true,
    required: true,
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
    default: () => new Date().toISOString().split('T')[0],
  },
});

medicalRecordSchema.pre('validate', async function (next) {
  if (this.isNew) {
    const lastRecord = await mongoose.model('medicalrecords').findOne({}).sort({ recordId: -1 });
    this.recordId = lastRecord ? lastRecord.recordId + 1 : 100;
  }
  next();
});

module.exports = mongoose.model('medicalrecords', medicalRecordSchema);