
const express = require('express');
const router = express.Router();
const nonFinancialContributionController = require('../controllers/nonFinancialContributionController');

//  routes
router.post('/contributions', nonFinancialContributionController.createContribution);
router.get('/contributions', nonFinancialContributionController.getAllContributions);
router.get('/contributions/:id', nonFinancialContributionController.getContributionById);
router.delete('/contributions/:id', nonFinancialContributionController.deleteContribution);
router.put('/contributions/:id', nonFinancialContributionController.updateContribution);

module.exports = router;