// backend/controllers/eventController.js
const Event = require('../models/Event');

// Get all events
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find();
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Create a new event
// backend/controllers/eventController.js
exports.createEvent = async (req, res) => {
  try {
    console.log(req.body);
    const newEvent = new Event(req.body);
    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update an event
exports.updateEvent = async (req, res) => {
  try {
    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedEvent);
} catch (error) {
  res.status(400).json({ error: error.message });
}
};

// Delete an event
exports.deleteEvent = async (req, res) => {
try {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ message: 'Event deleted successfully' });
} catch (error) {
  res.status(500).json({ error: error.message });
}
};
