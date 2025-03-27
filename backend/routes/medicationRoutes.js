//backend/routes/medicationRoutes
const express = require('express');
const router = express.Router();
const medicationController = require('../controllers/medicationController');

router.post('/medications', medicationController.createMedication);
router.get('/medications', medicationController.getAllMedications);
router.get('/medications/:id', medicationController.getMedicationById);
router.put('/medications/:id', medicationController.updateMedication);
router.delete('/medications/:id', medicationController.deleteMedication);
router.get('/caregiver/:caregiverId/medications', medicationController.getAssignedResidentMedications); 
router.put('/medications/:medicationId/administration', medicationController.updateMedicationAdministration);

module.exports = router;