const Medication = require('../models/medication');
const Resident = require('../models/Resident');
const MedicalRecord = require('../models/medicalRecord');
const CaregiverAssignment = require('../models/CaregiverAssignment');

exports.createMedication = async (req, res) => {
  try {
    const { residentId, medication, dosage, startDate, endDate, time } = req.body;

    if (!residentId || !medication || !dosage || !startDate || !endDate || !time) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const residentExists = await Resident.exists({ residentId: parseInt(residentId) });
    if (!residentExists) {
      return res.status(404).json({ error: 'Resident not found in residents collection' });
    }

    const medicalRecordExists = await MedicalRecord.exists({ residentId: parseInt(residentId) });
    if (!medicalRecordExists) {
      return res.status(400).json({ error: 'Resident does not have a medical record' });
    }

    const newMedication = new Medication({
      residentId: parseInt(residentId),
      medication,
      dosage,
      startDate,
      endDate,
      time
    });

    const savedMedication = await newMedication.save();
    res.status(201).json({
      message: 'Medication record created successfully',
      record: savedMedication
    });
  } catch (error) {
    console.error('Error creating medication:', error);
    res.status(500).json({
      error: 'Failed to create medication record',
      details: error.message
    });
  }
};

exports.getAllMedications = async (req, res) => {
  try {
    const medications = await Medication.find();
    res.status(200).json(medications);
  } catch (error) {
    console.error('Error fetching medications:', error);
    res.status(500).json({
      error: 'Failed to fetch medications',
      details: error.message
    });
  }
};

exports.getMedicationById = async (req, res) => {
  try {
    const medication = await Medication.findOne({ medicationId: req.params.id });
    if (!medication) {
      return res.status(404).json({ error: 'Medication not found' });
    }
    res.status(200).json(medication);
  } catch (error) {
    console.error('Error fetching medication:', error);
    res.status(500).json({
      error: 'Failed to fetch medication',
      details: error.message
    });
  }
};

exports.updateMedication = async (req, res) => {
  try {
    const { residentId, medication, dosage, startDate, endDate, time, administration, status } = req.body;

    if (!residentId || !medication || !dosage || !startDate || !endDate || !time || !status) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const medicationId = parseInt(req.params.id);

    const medicationRecord = await Medication.findOne({ medicationId });
    if (!medicationRecord) {
      return res.status(404).json({ error: `Medication with ID ${medicationId} not found` });
    }

    if (medicationRecord.administration !== "upcoming" && medicationRecord.status !== "pending") {
      return res.status(403).json({ 
        error: "Only medications with 'upcoming' administration or 'pending' status can be edited" 
      });
    }
    if (medicationRecord.status === "completed") {
      return res.status(403).json({ 
        error: "Medications with 'completed' status cannot be edited" 
      });
    }

    const updatedMedication = await Medication.findOneAndUpdate(
      { medicationId },
      {
        residentId: parseInt(residentId),
        medication,
        dosage,
        startDate,
        endDate,
        time,
        administration,
        status,
      },
      { new: true, runValidators: true }
    );

    if (!updatedMedication) {
      return res.status(500).json({ error: 'Failed to update medication record: No document matched' });
    }

    res.status(200).json({
      message: 'Medication record updated successfully',
      record: updatedMedication,
    });
  } catch (error) {
    console.error('Error updating medication:', error);
    res.status(500).json({
      error: 'Failed to update medication record',
      details: error.message,
    });
  }
};

exports.deleteMedication = async (req, res) => {
  try {
    const medicationId = req.params.id;

    const medication = await Medication.findOne({ medicationId });
    if (!medication) {
      return res.status(404).json({ error: `Medication with ID ${medicationId} not found` });
    }

    await Medication.deleteOne({ medicationId });

    res.status(200).json({
      message: 'Medication record deleted successfully',
      medicationId: medicationId,
    });
  } catch (error) {
    console.error('Error deleting medication:', error);
    res.status(500).json({
      error: 'Failed to delete medication',
      details: error.message,
    });
  }
};

exports.getAssignedResidentMedications = async (req, res) => {
  try {
    const { caregiverId } = req.params;

    const assignments = await CaregiverAssignment.find({ caregiverId: parseInt(caregiverId) });
    if (!assignments || assignments.length === 0) {
      return res.status(404).json({ error: 'No resident assignments found for this caregiver.' });
    }

    const residentIds = assignments.map((assignment) => assignment.residentId);
    const medications = await Medication.find({ residentId: { $in: residentIds } });

    const residents = await Resident.find(
      { residentId: { $in: residentIds } },
      { residentId: 1, fullName: 1, _id: 0 }
    );

    const medicationsWithNames = medications.map((med) => {
      const resident = residents.find((r) => r.residentId === med.residentId);
      return {
        ...med._doc,
        residentName: resident ? resident.fullName : 'Unknown',
      };
    });

    res.status(200).json(medicationsWithNames);
  } catch (error) {
    console.error('Error fetching assigned resident medications:', error);
    res.status(500).json({ error: 'Server error.', details: error.message });
  }
};



exports.updateMedicationAdministration = async (req, res) => {
  try {
    const { medicationId: medicationIdStr } = req.params;
    const { administration } = req.body;

    const medicationId = parseInt(medicationIdStr);
    if (isNaN(medicationId)) {
      return res.status(400).json({ error: 'Invalid medication ID' });
    }

    const medication = await Medication.findOne({ medicationId });
    if (!medication) {
      return res.status(404).json({ error: `Medication with ID ${medicationId} not found` });
    }

    const currentTime = new Date();
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):([0-5][0-9])$/;
    if (!timeRegex.test(medication.time)) {
      return res.status(400).json({ error: 'Invalid time format in medication record (expected HH:MM)' });
    }

    const datePart = currentTime.toISOString().split('T')[0];
    const dueTime = new Date(`${datePart}T${medication.time}:00`);
    const fiveMinutesAfter = new Date(dueTime.getTime() + 5 * 60 * 1000);

    console.log(`Current Time: ${currentTime.toISOString()}`);
    console.log(`Due Time: ${dueTime.toISOString()}`);
    console.log(`Five Minutes After: ${fiveMinutesAfter.toISOString()}`);

    if (currentTime < dueTime) {
      return res.status(403).json({
        error: 'Administration cannot be updated before the due time',
      });
    }

    if (currentTime <= fiveMinutesAfter) {
      if (!['given', 'missed'].includes(administration)) {
        return res.status(400).json({ error: 'Administration must be either "given" or "missed"' });
      }
    } else {
      if (medication.administration === 'given') {
        return res.status(403).json({
          error: 'Cannot change administration after the 5-minute window if already marked as "given"',
        });
      }
      if (administration !== 'missed') {
        return res.status(403).json({
          error: 'After the 5-minute window, only "missed" can be set if not already "given"',
        });
      }
    }

    const updatedMedication = await Medication.findOneAndUpdate(
      { medicationId },
      { administration },
      { new: true, runValidators: true }
    );

    if (!updatedMedication) {
      return res.status(500).json({ error: 'Failed to update medication: No document matched' });
    }

    res.status(200).json({
      message: 'Medication administration updated successfully',
      record: updatedMedication,
    });
  } catch (error) {
    console.error('Error updating medication administration:', error.stack);
    res.status(500).json({
      error: 'Failed to update medication administration',
      details: error.message,
    });
  }
};


module.exports = {
  createMedication: exports.createMedication,
  getAllMedications: exports.getAllMedications,
  getMedicationById: exports.getMedicationById,
  updateMedication: exports.updateMedication,
  deleteMedication: exports.deleteMedication,
  getAssignedResidentMedications: exports.getAssignedResidentMedications,
  updateMedicationAdministration: exports.updateMedicationAdministration,
};