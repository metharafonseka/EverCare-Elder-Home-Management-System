// backend/models/event.js
const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  eventId: {
    type: Number,
    unique: true,
  },
  title: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  time: {
    type: String,
    required: true,
  },
}, { timestamps: true });

// Auto-increment eventId before saving
eventSchema.pre('save', async function (next) {
  if (this.isNew) {
    const lastEvent = await this.constructor.findOne().sort({ eventId: -1 });
    this.eventId = lastEvent ? lastEvent.eventId + 1 : 1;
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
