//backend/controller/caregiverController
const Caregiver = require('../models/Caregiver');


// Add Caregiver
const addCaregiver = async (req, res) => {
  const { name, age, phoneNumber, email, gender, arrivalDate, address } = req.body;
  try {
    const newCaregiver = new Caregiver({ name, age, phoneNumber, email, gender, arrivalDate, address });
    await newCaregiver.save();
    res.status(201).json({ message: 'Caregiver added successfully', caregiver: newCaregiver });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add caregiver' });
  }
};

// Get All Caregivers
const getCaregivers = async (req, res) => {
  try {
    const caregivers = await Caregiver.find();
    res.json(caregivers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch caregivers' });
  }
};

// Delete Caregiver
const deleteCaregiver = async (req, res) => {
  try {
    const caregiver = await Caregiver.findByIdAndDelete(req.params.id);
    if (!caregiver) {
      return res.status(404).json({ error: 'Caregiver not found' });
    }
    res.json({ message: 'Caregiver deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete caregiver' });
  }
};

// Update Caregiver
const updateCaregiver = async (req, res) => {
  const { name, age, phoneNumber, email, gender, arrivalDate, address } = req.body;
  try {
    const updatedCaregiver = await Caregiver.findByIdAndUpdate(
      req.params.id,
      { name, age, phoneNumber, email, gender, arrivalDate, address },
      { new: true }
    );
    if (!updatedCaregiver) {
      return res.status(404).json({ error: 'Caregiver not found' });
    }
    res.json({ message: 'Caregiver updated successfully', caregiver: updatedCaregiver });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update caregiver' });
  }
};



module.exports = { addCaregiver, getCaregivers, deleteCaregiver, updateCaregiver }; // Add updateCaregiver here
