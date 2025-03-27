//backend/routes/medicalRecordRoutes
const express = require('express');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');

router.post('/medicalrecords', medicalRecordController.createMedicalRecord);

router.get('/medicalrecords', medicalRecordController.getAllRecords);

router.put('/medicalrecords/:recordId', medicalRecordController.updateRecord);

router.get('/residents', medicalRecordController.getAllResidents);

router.get('/medicalrecordhistory', medicalRecordController.getAllHistoryRecords);

router.delete('/medicalrecordhistory/:historyId', medicalRecordController.deleteHistoryRecord);

router.get('/caregiver', medicalRecordController.getCaregiverByEmail); 

router.get('/caregiver/:caregiverId/medicalrecords', medicalRecordController.getAssignedResidentMedicalRecords);


module.exports = router;