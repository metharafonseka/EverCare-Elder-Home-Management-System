const mongoose = require('mongoose');

const deactivatedResidentSchema = new mongoose.Schema({
  residentId: {
    type: Number,
    required: true,
    unique: true,
  },
  fullName: {
    type: String,
    required: true,
  },
  dob: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    required: true,
  },
  phoneNumber: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
  photo: {
    type: String,
  },
  familyContactName: {
    type: String,
    required: true,
  },
  familyContactPhone: {
    type: String,
    required: true,
  },
  relationshipToResident: {
    type: String,
    required: true,
  },
  familyContactEmail: {
    type: String,
    required: true,
  },
  roomNumber: {
    type: String,
    required: true,
  },
  bedNumber: {
    type: String,
    required: true,
  },
  dateOfAdmission: {
    type: Date,
    required: true,
  },
  deactivationDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('DeactivatedResident', deactivatedResidentSchema);