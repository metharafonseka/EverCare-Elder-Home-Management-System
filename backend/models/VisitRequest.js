//VisitRequest.js
const mongoose = require("mongoose");

const VisitRequestSchema = new mongoose.Schema({
  visitId: { 
    type: Number, 
    unique: true, 
    required: true
    },
  residentId: { 
    type: Number, 
    ref: "Resident", 
    required: true 
    },
  visitorName: { 
    type: String, 
    required: true 
    },
  relationship: { 
    type: String, 
    required: true 
    },
  visitDate: { 
    type: Date, 
    required: true 
    }, 
  visitTime: { 
    type: String, 
    required: true 
    }, 
  contactNumber: { 
    type: String 
    },
  email: { 
    type: String 
    },
  address: { 
    type: String 
    },
  purpose: { 
    type: String, 
    required: true 
    }, 
  status: { 
    type: String, 
    enum: ["Pending", "Approved", "Rejected"], 
    default: "Pending" 
    },
}, { timestamps: true }); 


module.exports = mongoose.model("VisitRequest", VisitRequestSchema);
