const FinancialContribution = require('../models/FinancialContribution');

// Create a new financial contribution
exports.createContribution = async (req, res) => {
  try {
    const { fullName, contactNo, email, country, address, specialNote, amount, creditCardNo } = req.body;

    if (!fullName || !contactNo || !email || !amount || !creditCardNo) {
      return res.status(400).json({ message: 'Missing required fields: fullName, contactNo, email, amount, and creditCardNo are required' });
    }

    const contribution = new FinancialContribution({
      fullName,
      contactNo,
      email,
      country,
      address,
      specialNote,
      amount,
      creditCardNo
    });

    await contribution.save();
    res.status(201).json({ message: 'Contribution submitted successfully', contribution });
  } catch (error) {
    res.status(500).json({ message: 'Server error: Unable to save contribution', error: error.message });
  }
};

// Get all contributions
exports.getContributions = async (req, res) => {
  try {
    const contributions = await FinancialContribution.find();
    res.status(200).json(contributions);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};



// Get total amount of all contributions
exports.getTotalAmount = async (req, res) => {
  try {
    const contributions = await FinancialContribution.find();
    const totalAmount = contributions.reduce((sum, contribution) => sum + contribution.amount, 0);
    res.status(200).json({ totalAmount });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error });
  }
};