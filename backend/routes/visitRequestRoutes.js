//visitRequestRoutes.js
const express = require('express');
const router = express.Router();
const visitRequestController = require('../controllers/visitRequestController');

// Create a new visit request
console.log("Setting up visit request route...");
router.post('/visit-request', visitRequestController.createVisitRequest);

// Fetch all visit requests
router.get('/visit-requests', visitRequestController.getAllVisitRequests);

// Fetch visit requests by date (for visitor limit check)
console.log("Setting up visit-requests-by-date route...");
router.get('/visit-requests-by-date', visitRequestController.getVisitRequestsByDate);

//update status
router.put("/visit-requests/:visitId/status", visitRequestController.updateVisitStatus);


module.exports = router;
