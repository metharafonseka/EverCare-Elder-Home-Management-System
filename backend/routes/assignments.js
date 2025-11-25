const express = require('express');
const router = express.Router();
const {
  assignCaregiverToEvent,
  getUnassignedEvents,
  getAssignments,
  updateAssignment,
  deleteAssignment,
} = require('../controllers/caregiverEventAssignmentController');

router.get('/unassigned-events', getUnassignedEvents);
router.get('/', getAssignments);
router.post('/assign', assignCaregiverToEvent);
router.put('/:id', updateAssignment);
router.delete('/:id', deleteAssignment);

module.exports = router;
