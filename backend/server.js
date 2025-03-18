const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

dotenv.config();

const financialContributionRoutes = require('./routes/financialContributionRoute');
const nonFinancialContributionRoutes = require('./routes/nonFinancialContributionRoute');
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000', // Adjust to your frontend URL
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  }));
// Routes with distinct prefixes
app.use('/api/financial', financialContributionRoutes);
app.use('/api/non-financial', nonFinancialContributionRoutes);


// Routes
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));