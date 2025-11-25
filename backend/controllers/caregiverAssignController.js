//backend/controller/caregiverAssignController.js
const CaregiverAssignment = require('../models/CaregiverAssignment');
const Caregiver = require('../models/Caregiver');
const Resident = require('../models/Resident');
const nodemailer = require('nodemailer');
require('dotenv').config();


const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false, // Bypass self-signed certificate check
  },
});

// Assign caregiver to a resident
exports.assignCaregiver = async (req, res) => {
  try {
    const { caregiverId, residentId, shift, date } = req.body;

    // Log the incoming request body
    console.log('Incoming request body:', req.body);

    // Validate required fields
    if (!caregiverId || !residentId || !shift || !date) {
      console.log('Validation failed: Missing required fields');
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Ensure caregiverId and residentId are numbers
    const caregiverIdNum = Number(caregiverId);
    const residentIdNum = Number(residentId);
    if (isNaN(caregiverIdNum) || isNaN(residentIdNum)) {
      console.log('Validation failed: caregiverId and residentId must be numbers');
      return res.status(400).json({ message: 'caregiverId and residentId must be numbers' });
    }

    // Find caregiver and resident by their IDs
    console.log('Looking up caregiver with caregiverId:', caregiverIdNum);
    const caregiver = await Caregiver.findOne({ caregiverId: caregiverIdNum });
    console.log('Caregiver found:', caregiver);

    console.log('Looking up resident with residentId:', residentIdNum);
    const resident = await Resident.findOne({ residentId: residentIdNum });
    console.log('Resident found:', resident);

    if (!caregiver) {
      console.log('Caregiver not found');
      return res.status(404).json({ message: `Caregiver with ID ${caregiverId} not found` });
    }
    if (!resident) {
      console.log('Resident not found');
      return res.status(404).json({ message: `Resident with ID ${residentId} not found` });
    }

    // Create a new caregiver assignment
    console.log('Creating new CaregiverAssignment with data:', {
      caregiverId: caregiverIdNum,
      residentId: residentIdNum,
      shift,
      date: new Date(date),
    });
    const assignment = new CaregiverAssignment({
      caregiverId: caregiverIdNum,
      residentId: residentIdNum,
      shift,
      date: new Date(date),
    });

    // Save the assignment
    console.log('Saving assignment to database...');
    const savedAssignment = await assignment.save({ writeConcern: { w: 'majority' } });
    console.log('Assignment saved successfully:', savedAssignment);

    // Send email to caregiver
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: caregiver.email,
      subject: 'New Caregiver Assignment',
      html: `
        <h2>New Assignment Details</h2>
        <p>Hello ${caregiver.name},</p>
        <p>You have been assigned to a resident. Here are the details:</p>
        <ul>
          <li><strong>Resident:</strong> ${resident.fullName} (ID: ${residentIdNum})</li>
          <li><strong>Shift:</strong> ${shift}</li>
          <li><strong>Date:</strong> ${new Date(date).toLocaleDateString()}</li>
        </ul>
        <p>Please contact the admin if you have any questions.</p>
        <p>Best regards,<br>Your Care Team</p>
      `,
    };

    await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${caregiver.email}`);

    res.status(201).json({ message: 'Caregiver assigned successfully and email sent', assignment: savedAssignment });
  } catch (error) {
    console.error('Error in assignCaregiver:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Fetch available residents for a specific date and shift
exports.getAvailableResidents = async (req, res) => {
  try {
    const { date, shift } = req.query;

    if (!date || !shift) {
      return res.status(400).json({ message: 'Date and shift are required' });
    }

    // Find residents who are available for the given date and shift
    const unavailableResidents = await ResidentAvailability.find({
      date: new Date(date).toISOString().split('T')[0],
      shift,
      isAvailable: false,
    }).distinct('residentId');

    const availableResidents = await Resident.find({
      residentId: { $nin: unavailableResidents },
    });

    res.status(200).json(availableResidents);
  } catch (error) {
    console.error('Error in getAvailableResidents:', error);
    res.status(500).json({ message: 'Error fetching available residents', error: error.message });
  }
};




// Fetch all caregiver assignments
exports.getAssignments = async (req, res) => {
  try {
    console.log('Fetching all caregiver assignments...');
    const assignments = await CaregiverAssignment.find();
    console.log('Assignments fetched:', assignments);

    // Format the data for the frontend table
    const formattedAssignments = assignments.map((assignment) => {
      // Safely handle the date field
      let formattedDate = 'N/A';
      if (assignment.date && !isNaN(new Date(assignment.date).getTime())) {
        formattedDate = assignment.date.toISOString().split('T')[0]; // Already in YYYY-MM-DD format
      }

      // Safely handle the shift field
      const formattedShift = assignment.shift || 'N/A';

      return {
        id: assignment.assignId.toString().padStart(3, '0'),
        residentId: assignment.residentId,
        caregiverId: assignment.caregiverId,
        date: formattedDate,
        shift: formattedShift,
        _id: assignment._id,
      };
    });

    console.log('Formatted assignments:', formattedAssignments);
    res.status(200).json(formattedAssignments);
  } catch (error) {
    console.error('Error in getAssignments:', error);
    res.status(500).json({ message: 'Error fetching assignments', error: error.message });
  }
};

// Update an assignment
exports.updateAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    const { caregiverId, residentId, shift, date } = req.body;

    console.log('Updating assignment with ID:', id);
    console.log('Update data:', { caregiverId, residentId, shift, date });

    const caregiverIdNum = Number(caregiverId);
    const residentIdNum = Number(residentId);
    if (isNaN(caregiverIdNum) || isNaN(residentIdNum)) {
      console.log('Validation failed: caregiverId and residentId must be numbers');
      return res.status(400).json({ message: 'caregiverId and residentId must be numbers' });
    }

    const caregiver = await Caregiver.findOne({ caregiverId: caregiverIdNum });
    const resident = await Resident.findOne({ residentId: residentIdNum });

    if (!caregiver) {
      return res.status(404).json({ message: `Caregiver with ID ${caregiverId} not found` });
    }
    if (!resident) {
      return res.status(404).json({ message: `Resident with ID ${residentId} not found` });
    }

    const updatedAssignment = await CaregiverAssignment.findByIdAndUpdate(
      id,
      {
        caregiverId: caregiverIdNum,
        residentId: residentIdNum,
        shift,
        date: new Date(date),
      },
      { new: true }
    );

    if (!updatedAssignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.status(200).json({ message: 'Assignment updated successfully', assignment: updatedAssignment });
  } catch (error) {
    console.error('Error in updateAssignment:', error);
    res.status(500).json({ message: 'Error updating assignment', error: error.message });
  }
};

// Delete an assignment
exports.deleteAssignment = async (req, res) => {
  try {
    const { id } = req.params;
    console.log('Deleting assignment with ID:', id);
    const deletedAssignment = await CaregiverAssignment.findByIdAndDelete(id);

    if (!deletedAssignment) {
      return res.status(404).json({ message: 'Assignment not found' });
    }

    res.status(200).json({ message: 'Assignment deleted successfully' });
  } catch (error) {
    console.error('Error in deleteAssignment:', error);
    res.status(500).json({ message: 'Error deleting assignment', error: error.message });
  }
};



