const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const bodyParser = require('body-parser');
const cron = require('node-cron');

dotenv.config();

const financialContributionRoutes = require('./routes/financialContributionRoute');
const nonFinancialContributionRoutes = require('./routes/nonFinancialContributionRoute');
const medicalRecordRoutes = require('./routes/medicalRecordRoutes');
const medicationRoutes = require('./routes/medicationRoutes');
const { scheduleReset } = require('./resetAdministration');

connectDB();

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(cors());
app.use(express.json());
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

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  scheduleReset();
});