const CaregiverAssignment = require('../models/CaregiverEventAssignment');
const Event = require('../models/Event');
const Caregiver = require('../models/Caregiver');

// Get all unassigned events
const getUnassignedEvents = async (req, res) => {
  try {
    const assignedEventIds = await CaregiverAssignment.find().distinct('eventId');
    const unassignedEvents = await Event.find({ eventId: { $nin: assignedEventIds } });
    res.status(200).json(unassignedEvents);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch unassigned events', error: err.message });
  }
};

// Get all caregiver event assignments
const getAssignments = async (req, res) => {
  try {
    console.log('Fetching all caregivignments...');
    const assignments = await CaregiverAssignment.find();
    console.log('Assignments fetched:', assignments);
    res.status(200).json(assignments);
  } catch (err) {
    console.error('Error in getAssignments:', err);
    res.status(500).json({ message: 'Failed to fetch assignments', error: err.message });
  }
};

// Assign a caregiver to an event
const assignCaregiverToEvent = async (req, res) => {
  console.log('Controller: ', req.body);
  try {
    const { caregiverId, eventId, role, date, duration } = req.body;

    if (!caregiverId || !eventId || !role || !date || !duration) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const caregiverIdNum = Number(caregiverId);
    const eventIdNum = Number(eventId);
    if (isNaN(caregiverIdNum) || isNaN(eventIdNum)) {
      return res.status(400).json({ message: 'caregiverId and eventId must be numbers' });
    }

    const caregiver = await Caregiver.findOne({ caregiverId: caregiverIdNum });
    if (!caregiver) {
      return res.status(404).json({ message: 'Caregiver not found' });
    }

    const event = await Event.findOne({ eventId: eventIdNum });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const newAssignment = new CaregiverAssignment({ caregiverId: caregiverIdNum, eventId: eventIdNum, role, date, duration });
    const savedAssignment = await newAssignment.save();
    res.status(201).json({ message: 'Caregiver successfully assigned to event.', assignment: savedAssignment });
  } catch (err) {
    res.status(500).json({ message: 'Assignment failed', error: err.message });
  }
};

// Update an event assignment
const updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { caregiverId, eventId, role, date, duration } = req.body;

    console.log('Updating assignment with ID:', id);
    console.log('Update data:', { caregiverId, eventId, role, date, duration });

    const caregiverIdNum = Number(caregiverId);
    const eventIdNum = Number(eventId);
    if (isNaN(caregiverIdNum) || isNaN(eventIdNum)) {
      return res.status(400).json({ message: 'caregiverId and eventId must be numbers' });
    }

    const caregiver = await Caregiver.findOne({ caregiverId: caregiverIdNum });
    if (!caregiver) {
      return res.status(404).json({ message: `Caregiver with ID ${caregiverId} not found` });
    }

    const event = await Event.findOne({ eventId: eventIdNum });
    if (!event) {
      return res.status(404).json({ message: `Event with ID ${eventId} not found` });
    }

    const updatedAssignment = await CaregiverAssignment.findByIdAndUpdate(
      id,
      { caregiverId: caregiverIdNum, eventId: eventIdNum, role, date, duration },
      { new: true }
    );

    if (!updatedAssignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.status(200).json({ message: 'Assignment updated successfully', assignment: updatedAssignment });
  } catch (err) {
    console.error('Error in updateAssignment:', err);
    res.status(500).json({ message: 'Error updating assignment', error: err.message });
  }
};

// Delete an event assignment
const deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Deleting assignment with ID:', id);
    const deletedAssignment = await CaregiverAssignment.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.status(200).json({ message: 'Assignment deleted successfully' });
  } catch (err) {
    console.error('Error in deleteAssignment:', err);
    res.status(500).json({ message: 'Error deleting assignment', error: err.message });
  }
};

module.exports = {
  getUnassignedEvents,
  getAssignments,
  assignCaregiverToEvent,
  updateAssignment,
  deleteAssignment,
};