const express = require('express');
const router = express.Router();
const financialContributionController = require('../controllers/financialContributionController');

// Routes
router.post('/contributions', financialContributionController.createContribution);
router.get('/contributions', financialContributionController.getContributions);
router.get('/total-amount', financialContributionController.getTotalAmount); // Add this line to define the route

module.exports = router;