//Resident.js
const mongoose = require('mongoose');

const ResidentSchema = new mongoose.Schema({
  residentId: { type: Number, unique: true, required: true },
  fullName: { type: String, required: true },
  dob: { type: Date, required: true },
  gender: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  address: { type: String, required: true },
  photo: { type: String }, 
  familyContactName: { type: String, required: true },
  familyContactPhone: { type: String, required: true },
  relationshipToResident: { type: String, required: true },
  familyContactEmail: { type: String, required: true ,unique: true },
  roomNumber: { type: String, required: true },
  bedNumber: { type: String, required: true },
  dateOfAdmission: { type: Date, required: true },
});

// Auto-increment residentId before saving a new record
ResidentSchema.pre("save", async function (next) {
  if (!this.residentId) {
    const lastResident = await mongoose
      .model("Resident")
      .findOne({}, {}, { sort: { residentId: -1 } });

    this.residentId = lastResident ? lastResident.residentId + 1 : 1;
  }
  next();
});

module.exports = mongoose.model('Resident', ResidentSchema);