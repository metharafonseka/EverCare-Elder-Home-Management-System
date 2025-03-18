//backend/models/NonFinancialContribution.js
const mongoose = require('mongoose');

const NonFinancialContributionSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  contactNo: { type: String, required: true },
  email: { type: String, required: true },
  country: { type: String },
  address: { type: String },
  specialNote: { type: String },
  typeOfContribution: { type: String, required: true },
  quantity: { type: Number, required: true },
}, { timestamps: true });

module.exports = mongoose.model('NonFinancialContribution', NonFinancialContributionSchema);
