// backend/routes/statesRoutes.js
const express = require('express');
const router = express.Router();
const Resident = require('../models/Resident');
const Caregiver = require('../models/Caregiver');
const FinancialContribution = require('../models/FinancialContribution'); // Include your financial contribution model

// Get total residents, caregivers, and financial contributions
router.get('/totals', async (req, res) => {
  try {
    const totalResidents = await Resident.countDocuments();
    const totalCaregivers = await Caregiver.countDocuments();

    // Get total financial contributions
    const totalFinancialContribution = await FinancialContribution.aggregate([
      { $group: { _id: null, totalAmount: { $sum: '$amount' } } }
    ]);
    const totalContributionAmount = totalFinancialContribution.length > 0 ? totalFinancialContribution[0].totalAmount : 0;

    res.json({
      totalResidents,
      totalCaregivers,
      totalFinancialContributions: totalContributionAmount
    });
  } catch (error) {
    console.error('Error fetching totals:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
