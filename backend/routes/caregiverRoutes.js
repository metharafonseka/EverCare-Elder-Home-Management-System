//backend/routes/caregiverRoutes
const express = require('express');
const router = express.Router();
const { addCaregiver, deleteCaregiver, getCaregivers, updateCaregiver } = require('../controllers/caregiverController');

// Route to add a new caregiver
router.post('/', addCaregiver);

// Route to get all caregivers
router.get('/', getCaregivers); 

// Route to delete a caregiver (using caregiverId)
router.delete('/:id', deleteCaregiver);

// Route to update a caregiver (using caregiverId)
router.put('/:id', updateCaregiver);

module.exports = router;
