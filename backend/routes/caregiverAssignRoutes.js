//backend/toutes/caregiverAssignmentRouts.js
const express = require('express');
const router = express.Router();
const { assignCaregiver, getAssignments, updateAssignment, deleteAssignment,getAvailableResidents} = require('../controllers/caregiverAssignController');

// Route to assign a caregiver to a resident
router.post('/assign', assignCaregiver);

// Route to get all caregiver assignments
router.get('/', getAssignments);

// Route to update an assignment
router.put('/:id', updateAssignment);

// Route to delete an assignment
router.delete('/:id', deleteAssignment);

router.get('/available-residents', getAvailableResidents); // New route

// Route to get caregiver's assigned details


//router.get('/assigned-details', getCaregiverAssignments); // Fixed this line

module.exports = router;
