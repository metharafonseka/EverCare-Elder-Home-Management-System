const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
  medicationId: {
    type: Number,
    unique: true,
  },
  residentId: {
    type: Number,
    ref: 'residents',
    required: true
  },
  medication: {
    type: String,
    required: true
  },
  dosage: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  administration: {
    type: String,
    enum: ['upcoming', 'missed', 'given'],
    default: function() {
      const currentTime = new Date();
      const [hours, minutes] = this.time.split(':');
      currentTime.setHours(parseInt(hours));
      currentTime.setMinutes(parseInt(minutes));
      
      const midnight = new Date();
      midnight.setHours(0, 0, 0, 0);
      
      return (currentTime > new Date() || currentTime.getTime() === midnight.getTime()) 
        ? 'upcoming' 
        : 'missed';
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'pending'],
    default: function() {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const startDate = new Date(this.startDate);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(this.endDate);
      endDate.setHours(0, 0, 0, 0);

      if (endDate < today) {
        return 'completed';
      } else if (startDate > today) {
        return 'pending';
      } else {
        return 'active';
      }
    }
  }
}, { timestamps: true });

medicationSchema.pre('validate', async function (next) {
  if (this.isNew) {
    try {
      const lastMedication = await mongoose.model('Medication').findOne().sort({ medicationId: -1 });
      this.medicationId = lastMedication ? lastMedication.medicationId + 1 : 1;
    } catch (error) {
      return next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Medication', medicationSchema);