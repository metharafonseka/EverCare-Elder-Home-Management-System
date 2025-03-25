const mongoose = require('mongoose');

const NonFinancialContributionSchema = new mongoose.Schema({
  contributionId: { type: Number, unique: true },
  fullName: { type: String, required: true },
  contactNo: { type: String, required: true },
  email: { type: String, required: true },
  country: { type: String },
  address: { type: String },
  specialNote: { type: String },
  typeOfContribution: [{
    type: { type: String, required: true },
    quantity: { type: Number, required: true }
  }], // Changed to an array of objects with type and quantity
}, { timestamps: true });

// Auto-increment contributionId before saving a new document
NonFinancialContributionSchema.pre('save', async function (next) {
  if (this.isNew) {
    try {
      const lastRecord = await mongoose.model('NonFinancialContribution')
        .findOne({}, { contributionId: 1 })
        .sort({ contributionId: -1 });

      this.contributionId = lastRecord ? lastRecord.contributionId + 1 : 100;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('NonFinancialContribution', NonFinancialContributionSchema);