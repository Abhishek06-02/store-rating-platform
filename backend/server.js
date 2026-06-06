const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB, sequelize } = require('./config/db');

// Import models to ensure associations are registered
require('./models');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const storeRoutes = require('./routes/storeRoutes');
const ratingRoutes = require('./routes/ratingRoutes');

const { errorHandler } = require('./middleware/errorMiddleware');

// Basic Health/Test Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Store Rating Platform API is active and healthy.',
    timestamp: new Date()
  });
});

// Root Route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Store Rating Platform API Running'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);

// Catch-All Global Error Handler (must be registered after routes)
app.use(errorHandler);

// Database Synchronization and Server Startup
const startServer = async () => {
  // Connect to database
  await connectDB();

  // Sync Sequelize Models (automatically creates tables if they don't exist)
  try {
    const syncOptions = process.env.NODE_ENV === 'development' ? { alter: true } : {};
    await sequelize.sync(syncOptions);
    console.log('Sequelize models synchronized successfully.');
    
    // Start Server
    app.listen(PORT, () => {
      console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to sync database models:', error);
    process.exit(1);
  }
};

startServer();
