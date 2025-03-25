//backend/models/Caregiver.js
const mongoose = require('mongoose');

const caregiverSchema = new mongoose.Schema({
  caregiverId: { type: Number, unique: true }, // Auto-incremented ID
  name: { type: String, required: true },
  age: { type: Number, required: true },
  phoneNumber: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  gender: { type: String, required: true },
  arrivalDate: { type: Date, required: true },
  address: { type: String, required: true }
});

// Auto-increment caregiverId starting from 100
caregiverSchema.pre('validate', async function (next) {
  if (this.isNew) {
    const lastCaregiver = await mongoose.model('Caregiver').findOne({}).sort({ caregiverId: -1 });
    this.caregiverId = lastCaregiver ? lastCaregiver.caregiverId + 1 : 100;
  }
  next();
});

module.exports = mongoose.model('Caregiver', caregiverSchema);