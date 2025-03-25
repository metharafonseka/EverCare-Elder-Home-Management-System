const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const financialContributionRoutes = require('./routes/financialContributionRoute');
const nonFinancialContributionRoutes = require('./routes/nonFinancialContributionRoute');

dotenv.config();

// Connect to MongoDB with error handling
connectDB()
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1); // Exit the process if MongoDB fails to connect
  });

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // Your frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// Routes with distinct prefixes
app.use('/api/auth', authRoutes);
app.use('/api/financial', financialContributionRoutes);
app.use('/api/non-financial', nonFinancialContributionRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));