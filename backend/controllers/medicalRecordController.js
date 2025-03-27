const MedicalRecord = require('../models/medicalRecord');
const MedicalRecordHistory = require('../models/medicalRecordHistory');
const Resident = require('../models/Resident');
const Caregiver = require('../models/Caregiver');
const CaregiverAssignment = require('../models/CaregiverAssignment');

//create new medical record
exports.createMedicalRecord = async (req, res) => {
  try {
    const { residentId, diagnosis, allergies, treatmentPlan, doctor, pastMedicalHistory, additionalNotes } = req.body;

    const residentExists = await Resident.exists({ residentId: parseInt(residentId) });
    if (!residentExists) {
      return res.status(400).json({ error: 'Resident ID does not exist.' });
    }

    const newRecord = new MedicalRecord({
      residentId: parseInt(residentId),
      diagnosis: Array.isArray(diagnosis) ? diagnosis : [], 
      allergies: Array.isArray(allergies) ? allergies : [], 
      treatmentPlan: treatmentPlan,
      doctor: doctor,
      pastMedicalHistory: pastMedicalHistory || '',
      additionalNotes: additionalNotes || '',
    });

    await newRecord.save();
    res.status(201).json({ message: 'Medical record created successfully.', record: newRecord });
  } catch (error) {
    console.error('Error creating medical record:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

//get all medical records
exports.getAllRecords = async (req, res) => {
  try {
    const records = await MedicalRecord.find();
    res.json(records);
  } catch (error) {
    console.error('Error fetching records:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

//update records
exports.updateRecord = async (req, res) => {
  try {
    const { recordId } = req.params;
    const updates = req.body;

    const existingRecord = await MedicalRecord.findOne({ recordId: parseInt(recordId) });
    if (!existingRecord) {
      return res.status(404).json({ error: 'Medical record not found.' });
    }

    const historyRecord = new MedicalRecordHistory({
      recordId: existingRecord.recordId,
      residentId: existingRecord.residentId,
      diagnosis: existingRecord.diagnosis,
      allergies: existingRecord.allergies,
      treatmentPlan: existingRecord.treatmentPlan,
      doctor: existingRecord.doctor,
      pastMedicalHistory: existingRecord.pastMedicalHistory,
      additionalNotes: existingRecord.additionalNotes,
      dateCreated: existingRecord.dateCreated,
      dateUpdated: new Date().toISOString().split('T')[0],
    });
    await historyRecord.save();

    if (updates.diagnosis && !Array.isArray(updates.diagnosis)) {
      updates.diagnosis = [updates.diagnosis];
    }
    if (updates.allergies && !Array.isArray(updates.allergies)) {
      updates.allergies = [updates.allergies];
    }
   
    const updatedRecord = await MedicalRecord.findOneAndUpdate(
      { recordId: parseInt(recordId) },
      updates,
      { new: true }
    );

    res.json({ message: 'Medical record updated.', record: updatedRecord });
  } catch (error) {
    console.error('Error updating record:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

//get all residents
exports.getAllResidents = async (req, res) => {
  try {
    const residents = await Resident.find({}, { residentId: 1, fullName: 1, familyContactEmail: 1, _id: 0 });
    res.status(200).json(residents);
  } catch (error) {
    console.error('Error fetching residents:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

//get all history recods
exports.getAllHistoryRecords = async (req, res) => {
  try {
    const historyRecords = await MedicalRecordHistory.find();
    res.json(historyRecords);
  } catch (error) {
    console.error('Error fetching history records:', error);
    res.status(500).json({
      error: 'Server error.',
      details: error.message
    });
  }
};

//delete history records
exports.deleteHistoryRecord = async (req, res) => {
  try {
    const { historyId } = req.params;
    const parsedHistoryId = parseInt(historyId);
    const deletedRecord = await MedicalRecordHistory.findOneAndDelete({ historyId: parsedHistoryId });

    if (!deletedRecord) {
      return res.status(404).json({ error: 'History record not found.' });
    }

    res.json({ message: 'History record deleted successfully.' });
  } catch (error) {
    console.error('Error deleting history record:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

exports.getCaregiverByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    const caregiver = await Caregiver.findOne({ email });
    if (!caregiver) {
      return res.status(404).json({ error: 'Caregiver not found.' });
    }
    res.status(200).json(caregiver);
  } catch (error) {
    console.error('Error fetching caregiver:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

exports.getAssignedResidentMedicalRecords = async (req, res) => {
  try {
    const { caregiverId } = req.params;
    const assignments = await CaregiverAssignment.find({ caregiverId: parseInt(caregiverId) });
    if (!assignments || assignments.length === 0) {
      return res.status(404).json({ error: 'No resident assignments found for this caregiver.' });
    }

    const residentIds = assignments.map((assignment) => assignment.residentId);
    const medicalRecords = await MedicalRecord.find({ residentId: { $in: residentIds } });
    const residents = await Resident.find(
      { residentId: { $in: residentIds } },
      { residentId: 1, fullName: 1, _id: 0 }
    );

    const recordsWithNames = medicalRecords.map((record) => {
      const resident = residents.find((r) => r.residentId === record.residentId);
      return {
        ...record._doc,
        residentName: resident ? resident.fullName : 'Unknown',
      };
    });

    res.status(200).json(recordsWithNames);
  } catch (error) {
    console.error('Error fetching assigned resident medical records:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};

module.exports = {
  createMedicalRecord: exports.createMedicalRecord,
  getAllRecords: exports.getAllRecords,
  updateRecord: exports.updateRecord,
  getAllResidents: exports.getAllResidents,
  getAllHistoryRecords: exports.getAllHistoryRecords,
  deleteHistoryRecord: exports.deleteHistoryRecord,
  getCaregiverByEmail: exports.getCaregiverByEmail,
  getAssignedResidentMedicalRecords: exports.getAssignedResidentMedicalRecords,
};