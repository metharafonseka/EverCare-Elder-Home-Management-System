//server.js
const express = require('express');
const mongoose = require("mongoose");
const dotenv = require('dotenv');
const cors = require('cors');
const fileUpload = require('express-fileupload');
const path = require("path"); 
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const residentRoutes = require('./routes/residentRoutes');
const visitRequestRoutes = require('./routes/visitRequestRoutes'); 


const bodyParser = require('body-parser');
const cron = require('node-cron');


dotenv.config();

const financialContributionRoutes = require('./routes/financialContributionRoute');
const nonFinancialContributionRoutes = require('./routes/nonFinancialContributionRoute');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const medicationRoutes = require('./routes/medicationRoutes');
const { scheduleReset } = require('./resetAdministration');

const caregiverRoutes = require('./routes/caregiverRoutes');
const caregiverAssignRoutes = require('./routes/caregiverAssignRoutes');

const statsRoutes = require('./routes/statsRoutes'); // Added statsRoutes
const assignmentRoutes = require('./routes/assignments');
const { assign } = require('nodemailer/lib/shared');
const eventRoutes = require('./routes/eventRoutes')


// Connect to MongoDB with error handling
connectDB()
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1); // Exit the process if MongoDB fails to connect
  });

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(cors());
app.use(express.json());

app.use(fileUpload());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/residents', residentRoutes);
app.use('/api/visit', visitRequestRoutes);
console.log("Visit request routes mounted on /api/visit");


app.use(cors({
    origin: 'http://localhost:3000', 
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  }));
  
// Routes 
app.use('/api/financial', financialContributionRoutes);
app.use('/api/non-financial', nonFinancialContributionRoutes);
app.use('/api', medicalRecordRoutes);
app.use('/api', medicationRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/caregivers', caregiverRoutes);
app.use('/api/caregiverassignments', caregiverAssignRoutes);
app.use('/api/stats', statsRoutes); // Added this line
app.use('/api/eventassignments', assignmentRoutes);
app.use('/api/events', eventRoutes)



const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  scheduleReset();
});

