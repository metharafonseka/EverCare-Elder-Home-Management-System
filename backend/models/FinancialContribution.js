const mongoose = require('mongoose');

const FinancialContributionSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  contactNo: { type: String, required: true },
  email: { type: String, required: true },
  country: { type: String },
  address: { type: String },
  specialNote: { type: String },
  amount: { type: mongoose.Schema.Types.Decimal128, required: true }, // Using Decimal128 for precise monetary values
  creditCardNo: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('FinancialContribution', FinancialContributionSchema);
