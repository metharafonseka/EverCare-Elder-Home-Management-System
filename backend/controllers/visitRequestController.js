const VisitRequest = require('../models/VisitRequest'); // Path to your VisitRequest model
const Resident = require('../models/Resident');
const mongoose = require('mongoose');

// Function to get the next available visitId
const getNextVisitId = async () => {
  const lastVisit = await VisitRequest.findOne().sort({ visitId: -1 });
  return lastVisit ? lastVisit.visitId + 1 : 1000; // Start from 1000 if no visits exist
};

// Create a new visit request
exports.createVisitRequest = async (req, res) => {
  try {
    // Validate visit date (at least 2 days after today)
    const today = new Date();
    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 2); // Add 2 days to today
    const visitDate = new Date(req.body.visitDate);

    if (visitDate < minDate) {
      return res.status(400).json({
        message: "Visit date must be at least 2 days after today.",
      });
    }

    // Check the number of visitors for the selected date
    const startOfDay = new Date(visitDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(visitDate);
    endOfDay.setHours(23, 59, 59, 999);

    const visitorCount = await VisitRequest.countDocuments({
      visitDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: { $in: ["Pending", "Approved"] }, // Count only pending or approved visits
    });

    if (visitorCount >= 5) {
      return res.status(400).json({
        message: "Maximum 5 visitors allowed per day. Please choose another date.",
      });
    }

    // Check for time slot conflict
    const visitTime = req.body.visitTime; // e.g., "10:00"
    const visitStart = parseInt(visitTime.split(":")[0]) * 60 + parseInt(visitTime.split(":")[1]);
    const visitEnd = visitStart + 120; // 2-hour duration

    const existingVisits = await VisitRequest.find({
      visitDate: { $gte: startOfDay, $lte: endOfDay },
      status: "Approved", // Only check approved visits
    }).lean();

    const hasConflict = existingVisits.some((visit) => {
      const existingStart = parseInt(visit.visitTime.split(":")[0]) * 60 + parseInt(visit.visitTime.split(":")[1]);
      const existingEnd = existingStart + 120;
      return visitStart < existingEnd && visitEnd > existingStart;
    });

    if (hasConflict) {
      return res.status(400).json({
        message: "The selected time slot is already booked. Please choose another time.",
      });
    }

    // Generate the next visitId
    const visitId = await getNextVisitId();

    // Add visitId to the request body and remove duration
    const visitRequestData = {
      ...req.body,
      visitId, 
      duration: undefined, 
    };

    const newVisitRequest = new VisitRequest(visitRequestData);

    await newVisitRequest.save();

    return res.status(201).json({
      message: "Visit request created successfully (Duration: 2 hours)",
      visitRequest: newVisitRequest,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: "Error creating visit request",
      error: err.message,
    });
  }
};

// Fetch all visit requests
exports.getAllVisitRequests = async (req, res) => {
  try {
    let visitRequests = await VisitRequest.find().lean();

    // Convert residentId from number to ObjectId when fetching resident details
    for (let request of visitRequests) {
      if (typeof request.residentId === "number") {
        const resident = await Resident.findOne({ residentId: request.residentId }).lean();
        if (resident) {
          request.residentName = resident.fullName;
        } else {
          request.residentName = "Unknown Resident";
        }
      } else if (mongoose.Types.ObjectId.isValid(request.residentId)) {
        const resident = await Resident.findById(request.residentId).lean();
        if (resident) {
          request.residentName = resident.fullName;
        } else {
          request.residentName = "Unknown Resident";
        }
      } else {
        request.residentName = "Invalid Resident ID";
      }
    }

    res.status(200).json(visitRequests);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching visit requests", error: err.message });
  }
};

// Fetch visit requests by date (for time slot availability)
exports.getVisitRequestsByDate = async (req, res) => {
  try {
    const { date } = req.query;
    const visitDate = new Date(date);
    const startOfDay = new Date(visitDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(visitDate);
    endOfDay.setHours(23, 59, 59, 999);

    const visits = await VisitRequest.find({
      visitDate: {
        $gte: startOfDay,
        $lte: endOfDay,
      },
      status: { $in: ["Pending", "Approved"] }, // Only pending or approved visits
    }).lean();

    res.status(200).json({ visits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching visit requests by date", error: err.message });
  }
};

// Update Visit Status
exports.updateVisitStatus = async (req, res) => {
  try {
    const { visitId } = req.params; // Get visitId from URL
    const { status } = req.body; 

    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const updatedVisitRequest = await VisitRequest.findOneAndUpdate(
      { visitId }, // Find by visitId instead of _id
      { status },
      { new: true }
    );

    if (!updatedVisitRequest) {
      return res.status(404).json({ message: "Visit request not found" });
    }

    res.status(200).json({ message: `Visit request ${status} successfully`, visitRequest: updatedVisitRequest });
  } catch (err) {
    console.error("Error updating visit status:", err);
    res.status(500).json({ message: "Error updating visit status", error: err.message });
  }
};